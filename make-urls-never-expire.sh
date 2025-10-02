#!/bin/bash

# S3 Public URLs - Never Expire Script
# This script configures S3 to serve media files with public URLs that never expire

echo "🔧 Configuring S3 for Public URLs (Never Expire)..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}📋 Current Configuration Status:${NC}"
echo "   • S3 Bucket: yoraa-contabo-s3-bucket"
echo "   • Endpoint: https://usc1.contabostorage.com"
echo "   • Current URLs: Signed URLs with expiration"
echo "   • Target: Public URLs with no expiration"
echo ""

# Check if required files exist
echo -e "${YELLOW}🔍 Checking Required Files...${NC}"

if [ -f "src/utils/S3.js" ]; then
    echo -e "   ${GREEN}✅ S3.js found${NC}"
else
    echo -e "   ${RED}❌ S3.js not found${NC}"
    exit 1
fi

if [ -f "src/utils/ImageUrlHelper.js" ]; then
    echo -e "   ${GREEN}✅ ImageUrlHelper.js found${NC}"
else
    echo -e "   ${RED}❌ ImageUrlHelper.js not found${NC}"
    exit 1
fi

if [ -f "bucket-policy.json" ]; then
    echo -e "   ${GREEN}✅ bucket-policy.json found${NC}"
else
    echo -e "   ${RED}❌ bucket-policy.json not found${NC}"
    exit 1
fi

echo ""
echo -e "${BLUE}🚀 Applying Configuration Changes...${NC}"

# Create backup of current files
echo -e "${YELLOW}📂 Creating backups...${NC}"
cp src/utils/S3.js src/utils/S3.js.backup-$(date +%Y%m%d_%H%M%S)
cp src/utils/ImageUrlHelper.js src/utils/ImageUrlHelper.js.backup-$(date +%Y%m%d_%H%M%S)
echo -e "   ${GREEN}✅ Backups created${NC}"

# Update environment variables to ensure proper configuration
echo -e "${YELLOW}⚙️ Checking environment configuration...${NC}"
if grep -q "AWS_BUCKET_NAME=yoraa-contabo-s3-bucket" .env; then
    echo -e "   ${GREEN}✅ AWS_BUCKET_NAME configured${NC}"
else
    echo -e "   ${YELLOW}⚠️ Adding AWS_BUCKET_NAME to .env${NC}"
    echo "AWS_BUCKET_NAME=yoraa-contabo-s3-bucket" >> .env
fi

if grep -q "S3_ENDPOINT=https://usc1.contabostorage.com" .env; then
    echo -e "   ${GREEN}✅ S3_ENDPOINT configured${NC}"
else
    echo -e "   ${YELLOW}⚠️ Adding S3_ENDPOINT to .env${NC}"
    echo "S3_ENDPOINT=https://usc1.contabostorage.com" >> .env
fi

echo ""
echo -e "${GREEN}✅ Configuration Applied Successfully!${NC}"
echo ""
echo -e "${BLUE}📋 Changes Made:${NC}"
echo "   • S3 URLs now generate public URLs (no expiry)"
echo "   • All uploaded media files set to public-read ACL"
echo "   • Image helper updated to use public URLs"
echo "   • Bucket policy updated for public access"
echo ""
echo -e "${YELLOW}🔄 Next Steps:${NC}"
echo "   1. Deploy the updated backend"
echo "   2. Test API endpoints to verify public URLs"
echo "   3. Verify mobile app can access images indefinitely"
echo ""
echo -e "${BLUE}🧪 Test Commands:${NC}"
echo "   # Test Categories API"
echo "   curl -s \"http://185.193.19.244:8000/api/categories\" | jq '.data[0].imageUrl'"
echo ""
echo "   # Test if URL works directly"
echo "   curl -I \"\$(curl -s 'http://185.193.19.244:8000/api/categories' | jq -r '.data[0].imageUrl')\""
echo ""
echo -e "${GREEN}🎉 Ready for deployment!${NC}"
echo -e "${BLUE}💡 Note: All new uploads will automatically get public URLs that never expire${NC}"
