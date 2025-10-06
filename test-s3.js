require('dotenv').config();
const { S3Client, ListObjectsV2Command, GetBucketPolicyCommand } = require('@aws-sdk/client-s3');

const s3 = new S3Client({
  region: process.env.AWS_REGION || 'us-central-1',
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

async function testBucket() {
  console.log('🔍 Testing S3 bucket configuration...');
  console.log('S3_ENDPOINT:', process.env.S3_ENDPOINT);
  console.log('AWS_BUCKET_NAME:', process.env.AWS_BUCKET_NAME);
  
  try {
    // Test bucket listing
    const listCommand = new ListObjectsV2Command({
      Bucket: process.env.AWS_BUCKET_NAME,
      MaxKeys: 5,
      Prefix: 'categories/'
    });
    
    const result = await s3.send(listCommand);
    console.log('✅ Bucket accessible, found objects:', result.Contents?.length || 0);
    if (result.Contents) {
      result.Contents.forEach(obj => {
        console.log(`  - Key: ${obj.Key}, Size: ${obj.Size} bytes`);
        const publicUrl = `${process.env.S3_ENDPOINT}/${process.env.AWS_BUCKET_NAME}/${obj.Key}`;
        console.log(`  - Public URL: ${publicUrl}`);
      });
    }
    
    // Test bucket policy
    try {
      const policyCommand = new GetBucketPolicyCommand({
        Bucket: process.env.AWS_BUCKET_NAME
      });
      const policyResult = await s3.send(policyCommand);
      console.log('📋 Bucket Policy:', JSON.stringify(JSON.parse(policyResult.Policy), null, 2));
    } catch (policyError) {
      console.log('⚠️  Could not retrieve bucket policy:', policyError.message);
    }
    
  } catch (error) {
    console.error('❌ Bucket access error:', error.message);
  }
}

testBucket();
