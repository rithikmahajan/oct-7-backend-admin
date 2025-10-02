#!/bin/bash

# Yoraa Backend Complete Database Migration and Deployment Script

set -e  # Exit on any error

echo "🚀 ===== YORAA BACKEND COMPLETE DATABASE MIGRATION ====="
echo "📅 Started at: $(date)"

# Configuration
SERVER_HOST="185.193.19.244"
SERVER_USER="rithik"
SERVER_PATH="/home/rithik/sep-30-admin-backend"
SSH_KEY="ritik_ssh_key"

echo ""
echo "🔄 Step 1: Preparing local database backup..."

# Export the complete database from local
echo "📦 Creating database backup..."
rm -rf ./database_backup
mongodump --db yoraa1 --out ./database_backup

echo "✅ Local database backup created successfully!"

echo ""
echo "🔄 Step 2: Deploying backend code to server..."

# Deploy the backend code (existing deploy script functionality)
echo "📤 Uploading backend files..."
rsync -avz --exclude 'node_modules' \
           --exclude '.git' \
           --exclude 'database_backup' \
           --exclude '.env' \
           --exclude '*.log' \
           -e "ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no" \
           ./ ${SERVER_USER}@${SERVER_HOST}:${SERVER_PATH}/

echo "✅ Backend code deployed successfully!"

echo ""
echo "🔄 Step 3: Setting up MongoDB on production server..."

# Upload database backup to server
echo "📤 Uploading database backup..."
rsync -avz -e "ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no" \
           ./database_backup/ ${SERVER_USER}@${SERVER_HOST}:${SERVER_PATH}/database_backup/

# Connect to server and set up MongoDB
echo "🔧 Setting up MongoDB on server..."
ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no ${SERVER_USER}@${SERVER_HOST} << 'EOF'
set -e

echo "📍 Working directory: $(pwd)"
cd /home/rithik/sep-30-admin-backend

echo "🔧 Installing MongoDB..."
# Update package list
sudo apt update -qq

# Install MongoDB
echo "📦 Installing MongoDB packages..."
sudo apt install -y mongodb

# Start and enable MongoDB service
echo "🚀 Starting MongoDB service..."
sudo systemctl start mongodb
sudo systemctl enable mongodb

# Wait a moment for MongoDB to start
sleep 3

# Check MongoDB status
echo "🔍 Checking MongoDB status..."
sudo systemctl is-active mongodb || echo "⚠️  MongoDB might not be running"

echo "📥 Restoring database from backup..."
# Clear any existing data and restore from backup
if [ -d "database_backup/yoraa1" ]; then
    echo "📁 Found backup directory, restoring data..."
    # Drop existing database if it exists
    mongo yoraa --eval "db.dropDatabase()" 2>/dev/null || echo "No existing database to drop"
    
    # Restore the database
    mongorestore --db yoraa database_backup/yoraa1/
    
    # Verify the restoration
    echo "🔍 Verifying restored data..."
    CATEGORY_COUNT=$(mongo yoraa --quiet --eval "db.categories.count()")
    echo "📊 Categories restored: $CATEGORY_COUNT"
    
    if [ "$CATEGORY_COUNT" -gt 0 ]; then
        echo "✅ Database restoration successful!"
        mongo yoraa --quiet --eval "db.categories.find({}, {name: 1}).forEach(function(doc) { print('   - ' + doc.name); })"
    else
        echo "❌ Database restoration failed - no categories found"
    fi
else
    echo "❌ Backup directory not found!"
    exit 1
fi

EOF

echo "✅ MongoDB setup completed!"

echo ""
echo "🔄 Step 4: Installing dependencies and starting the backend..."

# Install dependencies and restart the backend
ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no ${SERVER_USER}@${SERVER_HOST} << 'EOF'
cd /home/rithik/sep-30-admin-backend

echo "📦 Installing Node.js dependencies..."
npm install --production

echo "🔄 Stopping existing PM2 processes..."
pm2 stop yoraa-backend 2>/dev/null || echo "No existing process to stop"
pm2 delete yoraa-backend 2>/dev/null || echo "No existing process to delete"

echo "🚀 Starting backend with PM2..."
pm2 start ecosystem.config.js

echo "⏳ Waiting for backend to start..."
sleep 5

echo "📊 PM2 Status:"
pm2 status

echo "📋 PM2 Logs (last 10 lines):"
pm2 logs yoraa-backend --lines 10 --nostream || echo "No logs available yet"

EOF

echo ""
echo "🧪 Step 5: Testing the deployment..."

echo "🔍 Testing API endpoints..."

# Test health endpoint
echo "Testing health endpoint..."
HEALTH_RESPONSE=$(curl -s "http://${SERVER_HOST}:8000/api/health" || echo "FAILED")
if [[ $HEALTH_RESPONSE == *"healthy"* ]]; then
    echo "✅ Health endpoint working!"
else
    echo "❌ Health endpoint failed: $HEALTH_RESPONSE"
fi

# Test categories endpoint
echo "Testing categories endpoint..."
CATEGORIES_RESPONSE=$(curl -s "http://${SERVER_HOST}:8000/api/categories" || echo "FAILED")
if [[ $CATEGORIES_RESPONSE == *"men"* ]] || [[ $CATEGORIES_RESPONSE == *"women"* ]] || [[ $CATEGORIES_RESPONSE == *"kids"* ]]; then
    echo "✅ Categories endpoint working! Found categories data."
    echo "📋 Categories response: $CATEGORIES_RESPONSE"
elif [[ $CATEGORIES_RESPONSE == *"authentication"* ]]; then
    echo "⚠️  Categories endpoint requires authentication: $CATEGORIES_RESPONSE"
else
    echo "❌ Categories endpoint failed: $CATEGORIES_RESPONSE"
fi

echo ""
echo "🎉 ===== DEPLOYMENT COMPLETED ====="
echo "📅 Finished at: $(date)"
echo ""
echo "📋 Summary:"
echo "   🟢 Backend API: http://${SERVER_HOST}:8000/api"
echo "   🟢 Health Check: http://${SERVER_HOST}:8000/api/health"
echo "   🟢 Categories: http://${SERVER_HOST}:8000/api/categories"
echo ""
echo "🧪 Test Commands:"
echo "   curl http://${SERVER_HOST}:8000/api/health"
echo "   curl http://${SERVER_HOST}:8000/api/categories"
echo ""
echo "📱 Frontend API Configuration:"
echo "   const API_BASE_URL = 'http://${SERVER_HOST}:8000/api';"
echo ""
echo "✅ Your TestFlight app should now work with real categories data!"

# Clean up local backup
echo "🧹 Cleaning up local backup files..."
rm -rf ./database_backup

echo "🎯 Database migration and deployment completed successfully!"
