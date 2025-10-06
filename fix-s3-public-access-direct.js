const {
  S3Client,
  PutObjectCommand,
  PutObjectAclCommand,
  ListObjectsV2Command
} = require('@aws-sdk/client-s3');
require('dotenv').config();

// Configure S3 client with shorter timeout
const s3 = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
  requestHandler: {
    requestTimeout: 10000, // 10 second timeout
    httpsAgent: {
      timeout: 10000
    }
  }
});

const BUCKET_NAME = process.env.AWS_BUCKET_NAME;

async function fixS3PublicAccess() {
  console.log('🔧 S3 Public Access Fix Tool');
  console.log('============================');
  
  try {
    // Step 1: Create a test file with public-read ACL
    console.log('\n📤 Step 1: Testing upload with public-read ACL...');
    
    const testContent = 'This is a test file to verify public access is working.';
    const testKey = 'test-public-access.txt';
    
    const uploadParams = {
      Bucket: BUCKET_NAME,
      Key: testKey,
      Body: testContent,
      ContentType: 'text/plain',
      ACL: 'public-read' // Set ACL to public-read
    };

    await s3.send(new PutObjectCommand(uploadParams));
    console.log('✅ Test file uploaded with public-read ACL');
    
    // Step 2: Test if the uploaded file is publicly accessible
    const testUrl = `${process.env.S3_ENDPOINT}/${BUCKET_NAME}/${testKey}`;
    console.log(`🔗 Testing URL: ${testUrl}`);
    
    // Wait a moment for the upload to complete
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    try {
      const response = await fetch(testUrl);
      console.log(`📡 HTTP Status: ${response.status} ${response.statusText}`);
      
      if (response.status === 200) {
        const content = await response.text();
        console.log('🎉 SUCCESS! Public access is working!');
        console.log(`📝 Content: ${content}`);
        
        // Step 3: Now fix existing images
        console.log('\n🔧 Step 3: Fixing existing images...');
        await fixExistingImages();
        
      } else {
        console.log('❌ Test file is not publicly accessible');
        console.log('🔍 This indicates Contabo may not support public-read ACL or bucket policies');
      }
    } catch (httpError) {
      console.log('❌ HTTP test failed:', httpError.message);
    }
    
  } catch (error) {
    console.error('❌ Fix failed:', error.message);
    
    if (error.name === 'TimeoutError' || error.message.includes('timeout')) {
      console.log('\n🔍 Timeout detected. Possible solutions:');
      console.log('   1. Check network connectivity');
      console.log('   2. Verify Contabo service is operational');
      console.log('   3. Try using Contabo web console to set bucket to public');
    }
  }
}

async function fixExistingImages() {
  try {
    console.log('📋 Listing existing images to fix...');
    
    // List objects in batches
    let continuationToken = null;
    let processedCount = 0;
    let successCount = 0;
    
    do {
      const listParams = {
        Bucket: BUCKET_NAME,
        MaxKeys: 50
      };
      
      if (continuationToken) {
        listParams.ContinuationToken = continuationToken;
      }
      
      const listResult = await s3.send(new ListObjectsV2Command(listParams));
      
      if (listResult.Contents && listResult.Contents.length > 0) {
        console.log(`📦 Processing batch of ${listResult.Contents.length} objects...`);
        
        // Process objects in smaller batches to avoid overwhelming the API
        const batchSize = 5;
        for (let i = 0; i < listResult.Contents.length; i += batchSize) {
          const batch = listResult.Contents.slice(i, i + batchSize);
          
          const promises = batch.map(async (obj) => {
            try {
              await s3.send(new PutObjectAclCommand({
                Bucket: BUCKET_NAME,
                Key: obj.Key,
                ACL: 'public-read'
              }));
              successCount++;
              return true;
            } catch (error) {
              console.log(`⚠️  Could not set ACL for ${obj.Key}: ${error.message}`);
              return false;
            }
          });
          
          await Promise.all(promises);
          processedCount += batch.length;
          console.log(`   ✓ Processed ${processedCount} objects so far...`);
          
          // Small delay to avoid rate limits
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      
      continuationToken = listResult.NextContinuationToken;
    } while (continuationToken);
    
    console.log(`\n📊 Summary:`);
    console.log(`   📁 Total objects processed: ${processedCount}`);
    console.log(`   ✅ Successfully updated: ${successCount}`);
    console.log(`   ❌ Failed to update: ${processedCount - successCount}`);
    
    if (successCount > 0) {
      console.log('\n🎉 Some images should now be publicly accessible!');
      console.log('🧪 Test an image URL to verify:');
      console.log(`   ${process.env.S3_ENDPOINT}/${BUCKET_NAME}/[object-key]`);
    }
    
  } catch (error) {
    console.error('❌ Error fixing existing images:', error.message);
  }
}

// Run the fix
fixS3PublicAccess().catch(console.error);
