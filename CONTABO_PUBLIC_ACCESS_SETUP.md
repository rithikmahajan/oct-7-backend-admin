# Contabo Object Storage Public Access Configuration

## Overview

This implementation configures your Contabo Object Storage bucket to serve media files (images and videos) via permanent public URLs without expiry. This is essential for ecommerce applications where media needs to be always accessible to consumers.

## 🎯 What This Solution Provides

- **Permanent Public URLs**: Media files are accessible via direct URLs that never expire
- **No Authentication Required**: Public URLs work without any authentication
- **S3 API Compatibility**: Uses AWS S3 SDK with Contabo's S3-compatible API
- **Automatic Configuration**: Scripts to configure bucket for public access
- **Testing Tools**: Comprehensive testing to verify configuration

## 📁 Files Added/Modified

### New Files Created:
1. `src/utils/ContaboPublicConfig.js` - Main configuration utility
2. `src/routes/ContaboRoutes.js` - API endpoints for configuration and testing
3. `test-contabo-config.js` - Comprehensive test script
4. `configure-contabo-public-access.sh` - Shell script for configuration

### Modified Files:
1. `src/utils/S3.js` - Enhanced URL generation functions
2. `index.js` - Added Contabo routes

## 🔧 Configuration Steps

### Step 1: Verify Environment Variables

Ensure these variables are set in your `.env` file:

```bash
AWS_ACCESS_KEY_ID=your_contabo_access_key
AWS_SECRET_ACCESS_KEY=your_contabo_secret_key
AWS_REGION=us-central-1
AWS_BUCKET_NAME=yoraa-contabo-s3-bucket
S3_ENDPOINT=https://usc1.contabostorage.com
```

### Step 2: Configure Bucket for Public Access

Run the configuration programmatically:

```bash
# Option 1: Using Node.js
node test-contabo-config.js

# Option 2: Using the API endpoint
curl -X POST http://localhost:your-port/api/contabo/configure-public-access
```

### Step 3: Verify Configuration

Test that public access is working:

```bash
# Test via API
curl http://localhost:your-port/api/contabo/bucket-status
```

## 🌐 Public URL Format

Your media files will be accessible via URLs in this format:

```
https://yoraa-contabo-s3-bucket.usc1.contabostorage.com/folder/subfolder/filename.jpg
```

**Key Features:**
- ✅ **No Expiry**: URLs work permanently
- ✅ **No Authentication**: Direct access without tokens
- ✅ **CDN Ready**: Can be used with CDN services
- ✅ **Browser Compatible**: Works in all browsers and mobile apps

## 📋 API Endpoints

### Configure Public Access
```http
POST /api/contabo/configure-public-access
```
Configures the bucket for public access.

### Verify File Access
```http
GET /api/contabo/verify-access/:fileName
```
Checks if a specific file is publicly accessible.

### Get Bucket Status
```http
GET /api/contabo/bucket-status
```
Returns current bucket configuration status.

### Generate Public URL
```http
POST /api/contabo/generate-public-url
Content-Type: application/json

{
  "fileName": "images/products/product-image.jpg"
}
```

### Test Upload
```http
GET /api/contabo/test-upload
```
Performs a test upload and verifies public access.

## 🔍 Testing

### Automated Testing

Run the comprehensive test script:

```bash
node test-contabo-config.js
```

This will:
1. Configure bucket for public access
2. Test URL generation
3. Verify environment variables
4. Check URL format compliance
5. Provide troubleshooting guidance

### Manual Testing

1. Upload an image through your application
2. Copy the returned URL
3. Open the URL in a new browser tab/incognito window
4. The image should load without any authentication

## 🛠 How It Works

### Upload Process

1. **File Upload**: When you upload a file using `uploadMultipart()`:
   ```javascript
   const publicUrl = await uploadMultipart(file, 'images', 'product-123');
   // Returns: https://yoraa-contabo-s3-bucket.usc1.contabostorage.com/images/product-123/filename.jpg
   ```

2. **ACL Setting**: Files are uploaded with `public-read` ACL
3. **URL Generation**: Permanent public URLs are generated immediately
4. **No Expiry**: URLs remain valid as long as the file exists

### Bucket Configuration

The configuration applies these settings:

1. **Bucket Policy**: Allows public read access to all objects
2. **Public Access Block**: Disabled to allow public access
3. **Bucket ACL**: Set to `public-read`
4. **Static Website Hosting**: Enabled for better public access

## 🚨 Troubleshooting

### Common Issues

#### 1. 403 Forbidden Error
```bash
# Check bucket policy
curl -X GET http://localhost:your-port/api/contabo/bucket-status

# Reconfigure if needed
curl -X POST http://localhost:your-port/api/contabo/configure-public-access
```

#### 2. URL Format Issues
- Ensure `S3_ENDPOINT` includes protocol: `https://usc1.contabostorage.com`
- Verify bucket name matches exactly
- Check for typos in endpoint URL

#### 3. Environment Variables
```bash
# Verify all required variables are set
node -e "
const required = ['AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_BUCKET_NAME', 'S3_ENDPOINT'];
required.forEach(v => console.log(v + ':', process.env[v] ? 'SET' : 'MISSING'));
"
```

### Contabo-Specific Considerations

1. **Account Permissions**: Ensure your Contabo account has permissions for:
   - Bucket policy management
   - Public access configuration
   - ACL management

2. **Regional Endpoints**: Use the correct regional endpoint:
   - US Central: `https://usc1.contabostorage.com`
   - EU: Check your Contabo dashboard for the correct endpoint

3. **Support Contact**: If issues persist, contact Contabo support with:
   - Your bucket name
   - The specific error messages
   - Screenshots of the configuration

## 📊 Benefits for Your Application

### For Images
- ✅ Product images load instantly
- ✅ No authentication delays
- ✅ Perfect for mobile apps
- ✅ SEO friendly URLs

### For Videos
- ✅ Direct video streaming
- ✅ No bandwidth restrictions from auth
- ✅ Compatible with video players
- ✅ Fast loading times

### For Development
- ✅ Easy testing and debugging
- ✅ Works in all environments
- ✅ No complex authentication setup
- ✅ Consistent URL structure

## 🔒 Security Considerations

### What's Public
- ✅ Media files (images, videos) - **INTENDED**
- ❌ Sensitive documents - **AVOID UPLOADING**
- ❌ Private user data - **NEVER UPLOAD**

### Best Practices
1. **Separate Buckets**: Use different buckets for public vs private content
2. **File Naming**: Use non-guessable file names for any sensitive content
3. **Content Review**: Only upload content intended for public access
4. **Regular Audits**: Periodically review what's in your public bucket

## 📈 Performance Optimization

### CDN Integration
You can add a CDN in front of your Contabo URLs:

```javascript
// Example with CloudFlare or any CDN
const cdnUrl = publicUrl.replace(
  'https://yoraa-contabo-s3-bucket.usc1.contabostorage.com',
  'https://your-cdn-domain.com'
);
```

### Caching Headers
The S3 configuration includes appropriate caching headers for better performance.

## 📞 Support

If you encounter issues:

1. **First**: Run the test script to diagnose
2. **Second**: Check the troubleshooting section
3. **Third**: Review Contabo documentation
4. **Last Resort**: Contact Contabo support

---

## ✅ Implementation Checklist

- [ ] Environment variables configured
- [ ] Bucket configured for public access
- [ ] Test upload successful
- [ ] Public URL works in browser
- [ ] URLs work without authentication
- [ ] Application updated to use new URLs
- [ ] Testing completed
- [ ] Documentation reviewed

**Status**: Ready for production use! 🚀
