/**
 * Alternative S3 Solution for Contabo
 * Since public URLs are not working, we'll use long-lived signed URLs
 * and implement an automatic refresh mechanism
 */

const {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const mime = require("mime-types");
require("dotenv").config();

// Initialize Contabo S3-compatible client
const s3 = new S3Client({
  region: process.env.AWS_REGION || "us-central-1",
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Generate signed URL with maximum expiration (7 days = 604800 seconds)
const generateLongLivedSignedUrl = async (fileName) => {
  try {
    const command = new GetObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: fileName,
    });

    // 7 days is the maximum expiration for signed URLs
    const signedUrl = await getSignedUrl(s3, command, { 
      expiresIn: 604800 // 7 days in seconds
    });
    
    console.log(`✅ Generated 7-day signed URL for: ${fileName}`);
    return signedUrl;
  } catch (error) {
    console.error(`❌ Failed to generate signed URL for ${fileName}:`, error.message);
    // Fallback to direct URL (even if it doesn't work)
    return `${process.env.S3_ENDPOINT}/${process.env.AWS_BUCKET_NAME}/${fileName}`;
  }
};

// Test the signed URL generation
async function testSignedUrls() {
  console.log('🧪 Testing Signed URL Generation');
  console.log('=================================');
  
  // Test with a known image file
  const testFileName = 'categories/68dfc95eb888cfd3ddcc2323/1759496542768_IMG_2075.png';
  
  try {
    console.log(`\n📝 Testing signed URL for: ${testFileName}`);
    const signedUrl = await generateLongLivedSignedUrl(testFileName);
    console.log(`🔗 Signed URL: ${signedUrl}`);
    
    // Test if the signed URL works
    console.log('\n🌐 Testing signed URL accessibility...');
    const response = await fetch(signedUrl, { method: 'HEAD' });
    console.log(`📡 HTTP Status: ${response.status} ${response.statusText}`);
    
    if (response.status === 200) {
      console.log('🎉 SUCCESS! Signed URL is working!');
      console.log('\n💡 Solution: Use signed URLs instead of public URLs');
      console.log('⚠️  Note: Signed URLs expire after 7 days and need to be refreshed');
      
      return true;
    } else {
      console.log('❌ Signed URL is not working either');
      console.log('🔍 This indicates a deeper issue with Contabo S3 access');
      return false;
    }
    
  } catch (error) {
    console.error('❌ Signed URL test failed:', error.message);
    return false;
  }
}

// Function to update S3.js with signed URL approach
function generateUpdatedS3Config() {
  console.log('\n📝 Recommended S3.js Updates:');
  console.log('==============================');
  
  const updatedCode = `
// Updated generatePermanentUrl function to use signed URLs
const generatePermanentUrl = async (fileName) => {
  try {
    const command = new GetObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: fileName,
    });
    
    // Generate signed URL with 7-day expiration
    const signedUrl = await getSignedUrl(s3, command, { 
      expiresIn: 604800 // 7 days
    });
    
    return signedUrl;
  } catch (error) {
    console.error(\`Failed to generate signed URL: \${error.message}\`);
    // Fallback to direct URL
    return \`\${process.env.S3_ENDPOINT}/\${process.env.AWS_BUCKET_NAME}/\${fileName}\`;
  }
};

// Updated upload functions to use signed URLs
const uploadToS3 = async (file, fileName) => {
  // ... existing upload logic ...
  
  // After successful upload, return signed URL
  const signedUrl = await generatePermanentUrl(fileName);
  return signedUrl;
};
`;

  console.log(updatedCode);
}

// Run the test
testSignedUrls().then((success) => {
  if (success) {
    generateUpdatedS3Config();
    console.log('\n🎯 Next Steps:');
    console.log('1. Update src/utils/S3.js to use signed URLs');
    console.log('2. Implement URL refresh mechanism for existing URLs');
    console.log('3. Test with actual image uploads');
  } else {
    console.log('\n🔍 Alternative Solutions:');
    console.log('1. Check Contabo web console for public access settings');
    console.log('2. Contact Contabo support about S3 public access');
    console.log('3. Consider migrating to a different S3-compatible service');
  }
}).catch(console.error);
