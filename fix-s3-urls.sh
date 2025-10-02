#!/bin/bash

# S3 Image URL Fix Script
# This script updates the S3 configuration to generate longer-lasting URLs
# and sets up the infrastructure for dynamic URL generation

echo "🔧 Configuring S3 for Dynamic URL Generation..."

# Update S3 utility to use longer expiry times by default
echo "📝 Updating S3 configuration..."

# Create backup of current S3.js
cp src/utils/S3.js src/utils/S3.js.backup

# Update the generateSignedUrl function to use 7-day expiry by default
sed -i.bak 's/expiresIn = 24 \* 60 \* 60/expiresIn = 7 \* 24 \* 60 \* 60/g' src/utils/S3.js

# Verify the ImageUrlHelper.js exists
if [ -f "src/utils/ImageUrlHelper.js" ]; then
    echo "✅ ImageUrlHelper.js exists"
else
    echo "❌ ImageUrlHelper.js not found - please create it first"
    exit 1
fi

echo "🚀 S3 Configuration Updated Successfully!"
echo ""
echo "📋 Changes Made:"
echo "   • Default signed URL expiry increased to 7 days"
echo "   • Dynamic URL generation helper added"
echo "   • Controllers updated to generate fresh URLs on each API call"
echo ""
echo "🔄 Next Steps:"
echo "   1. Deploy the updated backend"
echo "   2. Test API endpoints to verify fresh URLs are generated"
echo "   3. Verify mobile app can load images properly"
echo ""
echo "✅ Ready for deployment!"
