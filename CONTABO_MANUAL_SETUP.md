# Contabo Object Storage - Manual Public Access Configuration

Based on your Contabo dashboard screenshots, here's how to configure public access:

## Method 1: Via Contabo Web Interface (RECOMMENDED)

### Step 1: Access Your Contabo Dashboard
1. Go to https://new.contabo.com
2. Navigate to Storage > Object Storage
3. Find your bucket: `yoraa-contabo-s3-bucket`

### Step 2: Make Bucket Public
1. Click on your bucket name `yoraa-contabo-s3-bucket`
2. You'll see a "Make public" button (as shown in your screenshot)
3. Click the "Make public" button
4. Confirm the action

### Step 3: Verify Public Access
After making the bucket public, test with this URL:
```
https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/test/url-format/1759763707793_url-format-test.txt
```

## Method 2: Via S3 API (Alternative)

If the web interface doesn't work, try this programmatic approach:

### Install AWS CLI v2
```bash
# On macOS
brew install awscli

# Or download from: https://awscli.amazonaws.com/AWSCLIV2.pkg
```

### Configure AWS CLI for Contabo
```bash
aws configure set aws_access_key_id 8639314847fff3d7c95c290dc6605027
aws configure set aws_secret_access_key bc20b9a54a278adfc32d70c276bb4695
aws configure set region us-central-1
```

### Apply Bucket Policy
```bash
# Create a bucket policy file
cat > contabo-bucket-policy.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": ["s3:GetObject"],
      "Resource": ["arn:aws:s3:::yoraa-contabo-s3-bucket/*"]
    }
  ]
}
EOF

# Apply the policy
aws s3api put-bucket-policy \
  --bucket yoraa-contabo-s3-bucket \
  --policy file://contabo-bucket-policy.json \
  --endpoint-url https://usc1.contabostorage.com
```

### Remove Public Access Blocks
```bash
aws s3api put-public-access-block \
  --bucket yoraa-contabo-s3-bucket \
  --public-access-block-configuration \
    BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false \
  --endpoint-url https://usc1.contabostorage.com
```

## Method 3: Contact Contabo Support

If neither method works, contact Contabo support with:
- Your bucket name: `yoraa-contabo-s3-bucket`  
- Request: "Please enable public read access for this bucket"
- Mention: "Need objects with public-read ACL to be accessible via direct URLs"

## Testing Public Access

Once configured, test these URLs in your browser:

**Path-style URL (Primary):**
```
https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/[your-file-path]
```

**Virtual-hosted URL (Alternative):**
```
https://yoraa-contabo-s3-bucket.usc1.contabostorage.com/[your-file-path]
```

## What Should Work After Configuration

1. **Upload a file** through your application
2. **Get a public URL** like: `https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/images/product123/photo.jpg`
3. **Open the URL** in a browser without any authentication
4. **The image/video loads** immediately
5. **URL never expires** - works permanently

## Current Status Check

Run this test to verify your current setup:
```bash
node test-url-formats.js
```

Expected result after configuration:
- Path-style URL: HTTP 200 ✅ SUCCESS
- File content accessible
- No authentication required

## For Your Application

Once public access is working:

1. **All uploads automatically get public URLs**
2. **URLs are permanent** (no expiry)
3. **Perfect for ecommerce** - customers can always access images/videos
4. **Mobile app friendly** - direct URLs work in all apps
5. **SEO optimized** - search engines can index images

## Troubleshooting

### If you get HTTP 401 (Unauthorized):
- Bucket is not public yet
- Use Contabo web interface to make bucket public
- Or contact Contabo support

### If you get HTTP 404 (Not Found):
- File doesn't exist
- Check the exact file path
- Verify upload was successful

### If URLs don't work at all:
- Check endpoint URL: `https://usc1.contabostorage.com`
- Verify bucket name: `yoraa-contabo-s3-bucket`
- Test with different URL format (path-style vs virtual-hosted)

---

**Next Step**: Use the Contabo web interface to click "Make public" on your bucket, then test the URLs again!
