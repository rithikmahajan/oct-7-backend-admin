#!/bin/bash

echo "🔄 Force restarting PM2 with new Atlas configuration..."

# Stop all PM2 processes
ssh root@185.193.19.244 "pm2 delete all"

# Copy the ecosystem config
scp ecosystem.config.js root@185.193.19.244:/var/www/yoraa-backend/

# Start with the new configuration
ssh root@185.193.19.244 "cd /var/www/yoraa-backend && pm2 start ecosystem.config.js"

# Show status
ssh root@185.193.19.244 "pm2 status"

echo "✅ PM2 restarted with Atlas configuration"
