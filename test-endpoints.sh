#!/bin/bash

# Test all possible endpoints and ports
SERVER_HOST="185.193.19.244"

echo "🧪 Testing all possible API endpoints..."

# Test different ports
for port in 8080 3000 3001 5000 8081; do
  echo "=== Testing port $port ==="
  
  # Test health endpoint
  echo -n "  /health: "
  curl -s -m 5 http://$SERVER_HOST:$port/health | head -1 | cut -c1-50
  
  # Test API health
  echo -n "  /api/health: "
  curl -s -m 5 http://$SERVER_HOST:$port/api/health | head -1 | cut -c1-50
  
  # Test categories
  echo -n "  /api/categories: "
  curl -s -m 5 http://$SERVER_HOST:$port/api/categories | head -1 | cut -c1-50
  
  echo ""
done

echo ""
echo "🔍 Checking PM2 logs for port information..."
