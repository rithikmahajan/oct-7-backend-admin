#!/bin/bash

# Port 8080 Cleanup and Backend Restart Script
set -e

SERVER_USER="root"
SERVER_HOST="185.193.19.244"
SSH_KEY_PATH="~/.ssh/contabo_server"

echo "🔧 Fixing port 8080 for backend API..."

# Connect to server and fix the port issue
ssh -i "$SSH_KEY_PATH" "$SERVER_USER@$SERVER_HOST" "
  echo '🛑 Stopping any conflicting services on port 8080...'
  
  # Kill any process using port 8080 (except PM2)
  fuser -k 8080/tcp 2>/dev/null || echo 'No conflicting processes found'
  
  # Stop nginx if it's running and conflicting
  systemctl stop nginx 2>/dev/null || echo 'Nginx not running'
  
  # Stop apache if it's running and conflicting  
  systemctl stop apache2 2>/dev/null || echo 'Apache not running'
  
  echo '🔄 Restarting PM2 backend on port 8080...'
  cd /var/www/yoraa-backend
  pm2 stop yoraa-api 2>/dev/null || echo 'PM2 process not running'
  pm2 delete yoraa-api 2>/dev/null || echo 'PM2 process not found'
  
  # Start fresh PM2 process
  pm2 start ecosystem.config.js --env production
  
  echo '⏳ Waiting for server to start...'
  sleep 5
  
  echo '🧪 Testing API endpoints...'
  curl -f http://localhost:8080/health && echo '✅ Health endpoint working'
  curl -f http://localhost:8080/api/health && echo '✅ API health endpoint working'
  curl -f http://localhost:8080/api/categories && echo '✅ Categories API working'
  
  echo '📊 Final PM2 status:'
  pm2 status
"

echo "🎉 Backend should now be accessible at http://185.193.19.244:8080"
echo "📱 Update your React Native app to use: http://185.193.19.244:8080/api"
