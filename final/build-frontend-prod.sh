#!/bin/bash

# Frontend Production Build Script
echo "🏗️  Building Yoraa Admin Panel Frontend for PRODUCTION..."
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
    echo -e "Usage: cd final && ./build-frontend-prod.sh"
    exit 1
fi

# Check if .env.production exists
if [ ! -f ".env.production" ]; then
    echo -e "${YELLOW}⚠️  .env.production file not found. Creating...${NC}"
    cat > .env.production << EOF
# Frontend Production Environment
VITE_API_BASE_URL=http://185.193.19.244:8000/api
VITE_APP_TITLE=Yoraa Admin Panel
VITE_NODE_ENV=production
EOF
    echo -e "${GREEN}✅ .env.production file created${NC}"
fi

echo -e "${BLUE}📋 Frontend Production Configuration:${NC}"
echo -e "  🌐 API URL: http://185.193.19.244:8000/api"
echo -e "  🏭 Environment: Production"
echo ""

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing dependencies...${NC}"
    npm install
    echo -e "${GREEN}✅ Dependencies installed${NC}"
fi

echo -e "${YELLOW}🏗️  Building for production...${NC}"
npm run build:prod

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ Production build completed successfully!${NC}"
    echo -e "${BLUE}📁 Build output available in 'dist' folder${NC}"
    echo ""
    echo -e "${BLUE}📝 Deployment Options:${NC}"
    echo -e "  1. Copy 'dist' folder to your web server"
    echo -e "  2. Use: npm run preview (to test build locally)"
    echo -e "  3. Deploy to static hosting (Netlify, Vercel, etc.)"
    echo ""
    echo -e "${BLUE}🔧 Server Configuration:${NC}"
    echo -e "  📄 Ensure your server serves index.html for all routes"
    echo -e "  🌐 Configure API proxy if needed"
else
    echo ""
    echo -e "${RED}❌ Build failed! Please check the errors above.${NC}"
    exit 1
fi
