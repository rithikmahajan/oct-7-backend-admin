#!/bin/bash

# Frontend Development Start Script
echo "🎨 Starting Yoraa Admin Panel Frontend in DEVELOPMENT mode..."
echo ""

# Color codes for better visibility
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if we're in the frontend directory
if [ ! -f "vite.config.js" ]; then
    echo -e "${RED}❌ Please run this script from the 'final' directory${NC}"
    echo -e "Usage: cd final && ./start-frontend-dev.sh"
    exit 1
fi

# Check if .env.development exists
if [ ! -f ".env.development" ]; then
    echo -e "${YELLOW}⚠️  .env.development file not found. Creating...${NC}"
    cat > .env.development << EOF
# Frontend Development Environment
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_TITLE=Yoraa Admin Panel - Development
VITE_NODE_ENV=development
EOF
    echo -e "${GREEN}✅ .env.development file created${NC}"
fi

echo -e "${BLUE}📋 Frontend Development Configuration:${NC}"
echo -e "  🌐 API URL: http://localhost:8000/api"
echo -e "  📱 Frontend URL: http://localhost:3001"
echo -e "  🔧 Environment: Development"
echo ""

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing dependencies...${NC}"
    npm install
    echo -e "${GREEN}✅ Dependencies installed${NC}"
fi

echo -e "${YELLOW}🚀 Starting Frontend Development Server...${NC}"
npm run dev

echo ""
echo -e "${GREEN}✅ Frontend development server started!${NC}"
echo -e "${BLUE}📝 Access Points:${NC}"
echo -e "  🌐 Admin Panel: http://localhost:3001"
echo -e "  👤 Login with: 7006114695 / R@2727thik"
