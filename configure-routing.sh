#!/bin/bash

# Configure server to route API requests properly
SERVER_USER="root"
SERVER_HOST="185.193.19.244" 
SSH_KEY_PATH="~/.ssh/contabo_server"

echo "🔧 Configuring API routing..."

ssh -i "$SSH_KEY_PATH" "$SERVER_USER@$SERVER_HOST" "
  # Check if there's an Nginx config
  if [ -f /etc/nginx/sites-available/default ]; then
    echo 'Found Nginx configuration'
    
    # Backup original config
    cp /etc/nginx/sites-available/default /etc/nginx/sites-available/default.backup
    
    # Create new config that routes /api to backend
    cat > /etc/nginx/sites-available/default << 'EOF'
server {
    listen 80 default_server;
    listen [::]:80 default_server;

    root /var/www/html;
    index index.html index.htm index.nginx-debian.html;
    server_name _;

    # Route API requests to Node.js backend
    location /api/ {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }

    # Route health check to Node.js backend
    location /health {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # Serve React app for everything else
    location / {
        try_files \$uri \$uri/ /index.html;
    }
}
EOF
    
    # Test and reload Nginx
    nginx -t && systemctl reload nginx
    echo 'Nginx configured and reloaded'
  else
    echo 'No Nginx found - using direct port'
  fi
  
  echo ''
  echo 'Testing API routing...'
  sleep 2
  curl -s http://localhost/api/health | head -2
"
