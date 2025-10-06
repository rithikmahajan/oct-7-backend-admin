const {
  S3Client,
  HeadBucketCommand,
  ListObjectsV2Command,
  PutBucketPolicyCommand,
  PutObjectAclCommand
} = require('@aws-sdk/client-s3');
require('dotenv').config();

console.log('🔧 S3 Configuration Diagnostic Tool');
console.log('====================================');

// Configure S3 client
const s3 = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET_NAME = process.env.AWS_BUCKET_NAME;

async function diagnoseBucket() {
  console.log(`\n📦 Bucket: ${BUCKET_NAME}`);
  console.log(`🌐 Endpoint: ${process.env.S3_ENDPOINT}`);
  console.log(`🔑 Access Key: ${process.env.AWS_ACCESS_KEY_ID.substring(0, 8)}...`);
  
  try {
    // Test 1: Check bucket exists
    console.log('\n🧪 Test 1: Checking bucket existence...');
    const headResult = await s3.send(new HeadBucketCommand({ Bucket: BUCKET_NAME }));
    console.log('✅ Bucket exists and is accessible');
    
    // Test 2: List a few objects
    console.log('\n🧪 Test 2: Listing objects...');
    const listResult = await s3.send(new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      MaxKeys: 3
    }));
    
    if (listResult.Contents && listResult.Contents.length > 0) {
      console.log(`✅ Found ${listResult.Contents.length} objects:`);
      listResult.Contents.forEach(obj => {
        const publicUrl = `${process.env.S3_ENDPOINT}/${BUCKET_NAME}/${obj.Key}`;
        console.log(`   📄 ${obj.Key}`);
        console.log(`   🔗 ${publicUrl}`);
      });
      
      // Test 3: Test HTTP access to first object
      console.log('\n🧪 Test 3: Testing HTTP access to first object...');
      const testUrl = `${process.env.S3_ENDPOINT}/${BUCKET_NAME}/${listResult.Contents[0].Key}`;
      
      try {
        const response = await fetch(testUrl, { method: 'HEAD' });
        console.log(`📡 HTTP Status: ${response.status} ${response.statusText}`);
        
        if (response.status === 200) {
          console.log('✅ Object is publicly accessible!');
        } else if (response.status === 401) {
          console.log('❌ Object is NOT publicly accessible (401 Unauthorized)');
          console.log('🔧 Need to configure bucket policy for public access');
        } else {
          console.log(`⚠️  Unexpected status code: ${response.status}`);
        }
      } catch (httpError) {
        console.log('❌ HTTP test failed:', httpError.message);
      }
      
    } else {
      console.log('📭 No objects found in bucket');
    }
    
    // Test 4: Try to apply bucket policy
    console.log('\n🧪 Test 4: Applying public read bucket policy...');
    const bucketPolicy = {
      Version: "2012-10-17",
      Statement: [
        {
          Sid: "PublicReadGetObject",
          Effect: "Allow",
          Principal: "*",
          Action: ["s3:GetObject"],
          Resource: [`arn:aws:s3:::${BUCKET_NAME}/*`]
        }
      ]
    };

    try {
      await s3.send(new PutBucketPolicyCommand({
        Bucket: BUCKET_NAME,
        Policy: JSON.stringify(bucketPolicy)
      }));
      console.log('✅ Bucket policy applied successfully');
      
      // Wait a moment and test again
      console.log('\n⏳ Waiting 3 seconds for policy to take effect...');
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      if (listResult.Contents && listResult.Contents.length > 0) {
        const testUrl = `${process.env.S3_ENDPOINT}/${BUCKET_NAME}/${listResult.Contents[0].Key}`;
        const response = await fetch(testUrl, { method: 'HEAD' });
        console.log(`📡 After policy update - HTTP Status: ${response.status} ${response.statusText}`);
        
        if (response.status === 200) {
          console.log('🎉 SUCCESS! Objects are now publicly accessible!');
        } else {
          console.log('⚠️  Policy applied but still not public. May need ACL updates.');
        }
      }
      
    } catch (policyError) {
      console.log('❌ Failed to apply bucket policy:', policyError.message);
      console.log('🔧 This could be due to Contabo-specific limitations');
    }
    
  } catch (error) {
    console.error('❌ Diagnostic failed:', error.message);
    console.log('\n🔍 Possible issues:');
    console.log('   - Network connectivity problems');
    console.log('   - Invalid credentials');
    console.log('   - Bucket does not exist');
    console.log('   - Contabo service unavailable');
  }
}

// Run diagnostics
diagnoseBucket().catch(console.error);
