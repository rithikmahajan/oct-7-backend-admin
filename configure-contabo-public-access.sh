#!/bin/bash

# Contabo S3 Bucket Public Access Configuration Script
# This script configures your Contabo S3 bucket for public access

# Load environment variables
source .env

echo "🚀 Starting Contabo S3 Public Access Configuration..."
echo "Bucket: $AWS_BUCKET_NAME"
echo "Endpoint: $S3_ENDPOINT"

# Install AWS CLI if not present (for policy management)
if ! command -v aws &> /dev/null; then
    echo "📦 Installing AWS CLI..."
    curl "https://awscli.amazonaws.com/AWSCLIV2.pkg" -o "AWSCLIV2.pkg"
    sudo installer -pkg AWSCLIV2.pkg -target /
    rm AWSCLIV2.pkg
fi

# Configure AWS CLI for Contabo
echo "⚙️  Configuring AWS CLI for Contabo..."
aws configure set aws_access_key_id $AWS_ACCESS_KEY_ID
aws configure set aws_secret_access_key $AWS_SECRET_ACCESS_KEY
aws configure set region $AWS_REGION
aws configure set output json

# Set custom endpoint for Contabo
aws configure set endpoint-url $S3_ENDPOINT

echo "📋 Applying bucket policy for public access..."
# Apply the bucket policy
aws s3api put-bucket-policy \
    --bucket $AWS_BUCKET_NAME \
    --policy file://bucket-policy.json \
    --endpoint-url $S3_ENDPOINT

# Disable block public access settings
echo "🔓 Disabling block public access settings..."
aws s3api put-public-access-block \
    --bucket $AWS_BUCKET_NAME \
    --public-access-block-configuration \
        BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false \
    --endpoint-url $S3_ENDPOINT

# Set bucket ACL to public-read
echo "🌐 Setting bucket ACL to public-read..."
aws s3api put-bucket-acl \
    --bucket $AWS_BUCKET_NAME \
    --acl public-read \
    --endpoint-url $S3_ENDPOINT

# Enable static website hosting (optional, but helps with public access)
echo "🏠 Enabling static website hosting..."
aws s3api put-bucket-website \
    --bucket $AWS_BUCKET_NAME \
    --website-configuration '{
        "IndexDocument": {
            "Suffix": "index.html"
        },
        "ErrorDocument": {
            "Key": "error.html"
        }
    }' \
    --endpoint-url $S3_ENDPOINT

# Test public access with a sample file
echo "🧪 Testing public access..."
echo "Testing public access to Contabo S3" > test-public-access.txt
aws s3 cp test-public-access.txt s3://$AWS_BUCKET_NAME/test-public-access.txt --endpoint-url $S3_ENDPOINT --acl public-read

# Generate test URL
TEST_URL="https://$AWS_BUCKET_NAME.usc1.contabostorage.com/test-public-access.txt"
echo "🔗 Test URL: $TEST_URL"

# Test the URL
echo "📡 Testing public URL access..."
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" $TEST_URL)

if [ $HTTP_STATUS -eq 200 ]; then
    echo "✅ SUCCESS: Public access is working! HTTP Status: $HTTP_STATUS"
    echo "✅ Your bucket is now configured for public access"
    echo "✅ All uploaded media will be publicly accessible without expiry"
else
    echo "❌ FAILED: Public access test failed. HTTP Status: $HTTP_STATUS"
    echo "❌ Please check your Contabo settings or contact support"
fi

# Cleanup test file
aws s3 rm s3://$AWS_BUCKET_NAME/test-public-access.txt --endpoint-url $S3_ENDPOINT
rm test-public-access.txt

echo "🎉 Configuration complete!"
echo ""
echo "📝 Important Notes:"
echo "• All objects uploaded with 'public-read' ACL will be publicly accessible"
echo "• URLs format: https://$AWS_BUCKET_NAME.usc1.contabostorage.com/path/to/file"
echo "• No expiry - URLs are permanent as long as files exist"
echo "• Make sure to use the updated S3.js utility functions"
