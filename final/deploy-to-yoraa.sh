#!/bin/bash

# Deploy Frontend to yoraa.in.net
# This script builds the React app and deploys it to the production server

echo "🚀 Starting deployment to yoraa.in.net..."
echo "======================================="

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Not in frontend directory. Please run from final/ folder."
    exit 1
fi

# Clean previous builds
echo "🧹 Cleaning previous builds..."
rm -rf dist/

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build for production
echo "🔨 Building for production..."
VITE_NODE_ENV=production npm run build:prod

# Check if build was successful
if [ ! -d "dist" ]; then
    echo "❌ Build failed! No dist folder found."
    exit 1
fi

echo "✅ Build completed successfully!"

# Show build information
echo ""
echo "📊 Build Information:"
echo "Size of dist folder:"
du -sh dist/

echo ""
echo "📁 Files in dist:"
ls -la dist/

# Create deployment package
echo ""
echo "📦 Creating deployment package..."
cd dist
tar -czf ../yoraa-admin-frontend.tar.gz .
cd ..

echo "✅ Deployment package created: yoraa-admin-frontend.tar.gz"

# Server deployment instructions
echo ""
echo "🌐 Deployment Instructions:"
echo "======================================="
echo "1. Upload yoraa-admin-frontend.tar.gz to your server"
echo "2. SSH to your server:"
echo "   ssh user@yoraa.in.net"
echo ""
echo "3. Extract on server (replace with your web root):"
echo "   cd /var/www/html/admin"
echo "   tar -xzf yoraa-admin-frontend.tar.gz"
echo ""
echo "4. Set proper permissions:"
echo "   chown -R www-data:www-data /var/www/html/admin"
echo "   chmod -R 755 /var/www/html/admin"
echo ""
echo "5. Configure Nginx/Apache to serve static files"
echo ""

# Check if we can deploy via SCP (if SSH keys are set up)
echo "🤖 Attempting automatic deployment..."
echo "Note: This requires SSH key authentication to be set up"

# You can uncomment and modify these lines if you have SSH access configured
# SERVER_USER="your-username"
# SERVER_HOST="yoraa.in.net"
# SERVER_PATH="/var/www/html/admin"

# echo "Uploading to server..."
# scp yoraa-admin-frontend.tar.gz $SERVER_USER@$SERVER_HOST:/tmp/
# ssh $SERVER_USER@$SERVER_HOST "cd $SERVER_PATH && tar -xzf /tmp/yoraa-admin-frontend.tar.gz && chown -R www-data:www-data . && chmod -R 755 ."

echo ""
echo "🎉 Frontend build ready for deployment!"
echo "📋 Next steps:"
echo "   - Upload yoraa-admin-frontend.tar.gz to your server"
echo "   - Extract it to your web root directory"
echo "   - Configure your web server to serve the files"
echo "   - Access your admin panel at https://yoraa.in.net/admin"
echo ""
