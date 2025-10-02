#!/bin/bash

echo "🔍 Checking server environment variables..."

# Check what MONGO_URI the server is using
ssh root@185.193.19.244 "cd /var/www/yoraa-backend && node -e 'console.log(\"MONGO_URI:\", process.env.MONGO_URI || \"NOT SET\")'"

echo "🔄 Stopping all PM2 processes..."
ssh root@185.193.19.244 "pm2 delete all"

echo "📋 Starting fresh with Atlas configuration..."
ssh root@185.193.19.244 "cd /var/www/yoraa-backend && pm2 start ecosystem.config.js --env production"

echo "📊 PM2 Status:"
ssh root@185.193.19.244 "pm2 status"

echo "🧪 Testing categories endpoint..."
sleep 3
curl -s "http://185.193.19.244:8000/api/categories" | jq .

echo "✅ Test complete"
