#!/bin/bash

# Direct startup test
SERVER_USER="root"
SERVER_HOST="185.193.19.244"
SSH_KEY_PATH="~/.ssh/contabo_server"

echo "🔧 Testing direct startup..."

ssh -i "$SSH_KEY_PATH" "$SERVER_USER@$SERVER_HOST" "
  echo '=== Stopping PM2 process ==='
  pm2 stop yoraa-api
  pm2 delete yoraa-api
  
  echo ''
  echo '=== Testing direct node startup ==='
  cd /var/www/yoraa-backend
  
  # Test if Node.js can start the app
  timeout 10s node index.js 2>&1 || echo 'Direct startup failed or timeout'
  
  echo ''
  echo '=== Checking if there are any missing dependencies ==='
  npm list --production --depth=0 | grep UNMET || echo 'All dependencies OK'
  
  echo ''
  echo '=== Checking Node.js version ==='
  node --version
  npm --version
  
  echo ''
  echo '=== Restarting with PM2 in development mode for better logging ==='
  NODE_ENV=development pm2 start index.js --name yoraa-api --log-date-format 'YYYY-MM-DD HH:mm:ss Z'
  
  echo ''
  echo '=== Waiting 5 seconds and checking status ==='
  sleep 5
  pm2 status
  
  echo ''
  echo '=== Recent logs ==='
  pm2 logs yoraa-api --lines 10 --nostream
"
