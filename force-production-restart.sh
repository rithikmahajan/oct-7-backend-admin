#!/bin/bash
echo "🔄 Force restarting PM2 with production environment..."

# SSH into server and manually restart with production environment
echo "R@2727thik" | ssh -T rithik@185.193.19.244 << 'EOF'
cd /var/www/yoraa-backend
echo "🔄 Stopping current PM2 process..."
pm2 delete yoraa-backend 2>/dev/null || true

echo "🚀 Starting with production environment..."
pm2 start ecosystem.config.js --env production

echo "📊 PM2 status:"
pm2 status

echo "🧪 Testing categories API in 3 seconds..."
sleep 3
curl -s http://localhost:8000/api/categories | head -200
EOF
