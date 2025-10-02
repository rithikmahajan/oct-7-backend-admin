#!/bin/bash

# Simple check for backend status
SERVER_USER="root" 
SERVER_HOST="185.193.19.244"
SSH_KEY_PATH="~/.ssh/contabo_server"

echo "🔍 Quick status check..."

ssh -i "$SSH_KEY_PATH" "$SERVER_USER@$SERVER_HOST" "
  echo '=== PM2 Status ==='
  pm2 status
  
  echo ''
  echo '=== Recent Logs ==='  
  pm2 logs yoraa-api --lines 5 --nostream
  
  echo ''
  echo '=== Testing localhost API ==='
  curl -s http://localhost:8080/health | head -2 || echo 'Health check failed'
  curl -s http://localhost:8080/api/health | head -2 || echo 'API health check failed'
"
