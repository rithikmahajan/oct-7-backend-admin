#!/bin/bash

# Check PM2 logs and status
SERVER_USER="root"
SERVER_HOST="185.193.19.244"
SSH_KEY_PATH="~/.ssh/contabo_server"

echo "🔍 Checking PM2 logs and status..."

ssh -i "$SSH_KEY_PATH" "$SERVER_USER@$SERVER_HOST" "
  echo '=== PM2 Status ==='
  pm2 status
  
  echo ''
  echo '=== PM2 Logs (last 20 lines) ==='
  pm2 logs yoraa-api --lines 20 --nostream
  
  echo ''
  echo '=== Process on port 8080 ==='
  lsof -i :8080 2>/dev/null || echo 'No process on port 8080'
  
  echo ''
  echo '=== Environment check ==='
  cd /var/www/yoraa-backend
  ls -la .env* 2>/dev/null || echo 'No .env files found'
"
