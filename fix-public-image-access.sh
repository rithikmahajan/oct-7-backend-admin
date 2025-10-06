#!/bin/bash

# Contabo S3 Public Access Configuration Fix
# This script helps configure Contabo S3 bucket for public image access

echo "🔧 Contabo S3 Public Access Configuration Fix"
echo "============================================"

# Load environment variables
source .env 2>/dev/null || echo "Warning: .env file not found"

echo ""
echo "📋 Current Configuration:"
echo "S3_ENDPOINT: $S3_ENDPOINT"
echo "AWS_BUCKET_NAME: $AWS_BUCKET_NAME"
echo "AWS_REGION: $AWS_REGION"

echo ""
echo "🔍 Issue Analysis:"
echo "The images are returning 401 Unauthorized because:"
echo "1. Contabo S3 bucket doesn't have public read access enabled"
echo "2. Individual objects don't have public-read ACL"
echo "3. Bucket policy might not be applied correctly"

echo ""
echo "🛠️  Required Solutions:"
echo ""
echo "OPTION 1: Enable Public Access via Contabo Console"
echo "=================================================="
echo "1. Log into your Contabo account"
echo "2. Go to Object Storage → Buckets"
echo "3. Select bucket: $AWS_BUCKET_NAME"
echo "4. Go to 'Permissions' or 'Bucket Policy'"
echo "5. Apply this bucket policy:"

cat << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::yoraa-contabo-s3-bucket/*"
    }
  ]
}
EOF

echo ""
echo "6. Also check 'Block Public Access' settings and ensure they're disabled"
echo "7. Make sure 'Public Read' is enabled for the bucket"

echo ""
echo "OPTION 2: Use AWS CLI (if Contabo supports it)"
echo "=============================================="
echo "aws s3api put-bucket-policy --bucket $AWS_BUCKET_NAME --policy file://bucket-policy.json --endpoint-url $S3_ENDPOINT"
echo ""
echo "aws s3api put-public-access-block --bucket $AWS_BUCKET_NAME --public-access-block-configuration BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false --endpoint-url $S3_ENDPOINT"

echo ""
echo "OPTION 3: Alternative - Use Signed URLs (Temporary Solution)"
echo "==========================================================="
echo "If public access cannot be enabled, modify the backend to use signed URLs:"
echo "- Change getPublicUrl() function in src/utils/S3.js"
echo "- Use generateSignedUrl() instead"
echo "- Set expiration to 24 hours or longer"

echo ""
echo "🧪 Testing Commands:"
echo "==================="
echo "Test bucket policy application:"
echo "curl -I '$S3_ENDPOINT/$AWS_BUCKET_NAME/'"
echo ""
echo "Test image access:"
echo "curl -I 'https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/categories/68dfc95eb888cfd3ddcc2323/1759496542768_IMG_2075.png'"

echo ""
echo "📝 Next Steps:"
echo "1. Apply the bucket policy through Contabo console"
echo "2. Test image access using the curl command above"
echo "3. If successful, all existing and new images will be publicly accessible"
echo "4. Re-upload images if needed to apply public-read ACL"

echo ""
echo "⚠️  Important Notes:"
echo "- This is an ecommerce application requiring permanent public image URLs"
echo "- Signed URLs are not suitable for product images as they expire"
echo "- Public access is necessary for images to work in mobile apps and external systems"
echo "- Ensure only the /categories/, /products/, /banners/ folders are public, not sensitive data"
