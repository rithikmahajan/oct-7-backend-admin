const {
  S3Client,
  HeadBucketCommand,
  PutPublicAccessBlockCommand,
  PutBucketPolicyCommand,
  PutBucketAclCommand,
  PutBucketCorsCommand,
  ListObjectsV2Command,
  PutObjectAclCommand
} = require('@aws-sdk/client-s3');
const { NodeHttpHandler } = require('@smithy/node-http-handler');
require('dotenv').config();

// Configure AWS SDK v3 for Contabo S3
const s3 = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: true, // Required for Contabo
  requestHandler: new NodeHttpHandler({
    connectionTimeout: 5000,
    socketTimeout: 20000,
  }),
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET_NAME = process.env.AWS_BUCKET_NAME;

console.log('🔧 Configuring Contabo S3 for Public Access...');
console.log(`📦 Bucket: ${BUCKET_NAME}`);
console.log(`🌐 Endpoint: ${process.env.S3_ENDPOINT}`);

async function configurePublicAccess() {
  try {
    // Step 1: Check if bucket exists (non-blocking)
    console.log('\n📋 Step 1: Checking bucket existence...');
    try {
      await s3.send(new HeadBucketCommand({ Bucket: BUCKET_NAME }));
      console.log('✅ Bucket exists');
    } catch (error) {
      console.log('⚠️  Could not verify bucket with HeadBucket (continuing):', error.message);
    }

    // Step 2: Disable Block Public Access (if supported by Contabo)
    console.log('\n📋 Step 2: Attempting to disable Block Public Access...');
    try {
      const publicAccessBlockConfig = {
        Bucket: BUCKET_NAME,
        PublicAccessBlockConfiguration: {
          BlockPublicAcls: false,
          IgnorePublicAcls: false,
          BlockPublicPolicy: false,
          RestrictPublicBuckets: false
        }
      };
      
      await s3.send(new PutPublicAccessBlockCommand(publicAccessBlockConfig));
      console.log('✅ Block Public Access settings disabled');
    } catch (error) {
      console.log('⚠️  Block Public Access configuration not supported (this is normal for some S3-compatible services)');
      console.log('   Error:', error.message);
    }

    // Step 3: Apply bucket policy for public read access
    console.log('\n📋 Step 3: Applying public read bucket policy...');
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

    const policyParams = {
      Bucket: BUCKET_NAME,
      Policy: JSON.stringify(bucketPolicy)
    };

    await s3.send(new PutBucketPolicyCommand(policyParams));
    console.log('✅ Bucket policy applied successfully');

    // Step 4: Set bucket ACL to public-read (fallback)
    console.log('\n📋 Step 4: Setting bucket ACL to public-read...');
    try {
      await s3.send(new PutBucketAclCommand({
        Bucket: BUCKET_NAME,
        ACL: 'public-read'
      }));
      console.log('✅ Bucket ACL set to public-read');
    } catch (error) {
      console.log('⚠️  Could not set bucket ACL:', error.message);
    }

    // Step 5: Configure CORS for web access
    console.log('\n📋 Step 5: Configuring CORS for web access...');
    const corsConfiguration = {
      Bucket: BUCKET_NAME,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedHeaders: ['*'],
            AllowedMethods: ['GET', 'HEAD'],
            AllowedOrigins: ['*'],
            ExposeHeaders: ['ETag'],
            MaxAgeSeconds: 3000
          }
        ]
      }
    };

    try {
      await s3.send(new PutBucketCorsCommand(corsConfiguration));
      console.log('✅ CORS configuration applied');
    } catch (error) {
      console.log('⚠️  Could not set CORS configuration:', error.message);
    }

    // Step 6: Test configuration by listing some objects
    console.log('\n📋 Step 6: Testing configuration...');
    try {
      const listResult = await s3.send(new ListObjectsV2Command({
        Bucket: BUCKET_NAME,
        MaxKeys: 5
      }));

      if (listResult.Contents && listResult.Contents.length > 0) {
        console.log(`📁 Found ${listResult.Contents.length} objects (showing first 5):`);
        
        for (const obj of listResult.Contents) {
          const publicUrl = `${process.env.S3_ENDPOINT}/${BUCKET_NAME}/${obj.Key}`;
          console.log(`   📄 ${obj.Key}`);
          console.log(`   🔗 ${publicUrl}`);
          
          // Test HTTP access to the first object
          if (obj === listResult.Contents[0]) {
            console.log('\n🧪 Testing HTTP access to first object...');
            try {
              const https = require('https');
              const http = require('http');
              const url = require('url');
              
              const parsedUrl = url.parse(publicUrl);
              const client = parsedUrl.protocol === 'https:' ? https : http;
              
              const testRequest = new Promise((resolve, reject) => {
                const req = client.request({
                  hostname: parsedUrl.hostname,
                  port: parsedUrl.port,
                  path: parsedUrl.path,
                  method: 'HEAD'
                }, (res) => {
                  resolve(res.statusCode);
                });
                
                req.on('error', reject);
                req.end();
              });
              
              const statusCode = await testRequest;
              if (statusCode === 200) {
                console.log('✅ Object is publicly accessible!');
              } else {
                console.log(`❌ Object returned status code: ${statusCode}`);
              }
            } catch (error) {
              console.log('❌ Error testing HTTP access:', error.message);
            }
          }
        }
      } else {
        console.log('📁 No objects found in bucket');
      }
    } catch (error) {
      console.error('❌ Could not list objects:', error.message);
    }

    console.log('\n🎉 Configuration complete!');
    console.log('\n📝 Summary:');
    console.log('   ✓ Bucket policy applied for public read access');
    console.log('   ✓ CORS configured for web access');
    console.log('   ✓ All new uploads will be publicly accessible');
    console.log('\n⚠️  Note: Existing objects may need individual ACL updates');

  } catch (error) {
    console.error('❌ Configuration failed:', error);
  }
}

// Step 7: Function to make existing objects public
async function makeExistingObjectsPublic() {
  console.log('\n📋 Step 7: Making existing objects public...');
  
  try {
    let continuationToken = null;
    let totalObjects = 0;
    let processedObjects = 0;
    
    do {
      const listParams = {
        Bucket: BUCKET_NAME,
        MaxKeys: 100
      };
      
      if (continuationToken) {
        listParams.ContinuationToken = continuationToken;
      }
      
      const listResult = await s3.send(new ListObjectsV2Command(listParams));
      
      if (listResult.Contents && listResult.Contents.length > 0) {
        totalObjects += listResult.Contents.length;
        
        console.log(`📦 Processing batch of ${listResult.Contents.length} objects...`);
        
        // Process objects in batches to avoid overwhelming the API
        const batchSize = 10;
        for (let i = 0; i < listResult.Contents.length; i += batchSize) {
          const batch = listResult.Contents.slice(i, i + batchSize);
          
          const promises = batch.map(async (obj) => {
            try {
              await s3.send(new PutObjectAclCommand({
                Bucket: BUCKET_NAME,
                Key: obj.Key,
                ACL: 'public-read'
              }));
              processedObjects++;
              return true;
            } catch (error) {
              console.log(`⚠️  Could not set ACL for ${obj.Key}: ${error.message}`);
              return false;
            }
          });
          
          await Promise.all(promises);
          console.log(`   ✓ Processed ${Math.min(i + batchSize, listResult.Contents.length)}/${listResult.Contents.length} in current batch`);
        }
      }
      
      continuationToken = listResult.NextContinuationToken;
    } while (continuationToken);
    
    console.log(`\n✅ Finished processing existing objects:`);
    console.log(`   📊 Total objects found: ${totalObjects}`);
    console.log(`   ✅ Successfully updated: ${processedObjects}`);
    console.log(`   ❌ Failed to update: ${totalObjects - processedObjects}`);
    
  } catch (error) {
    console.error('❌ Error processing existing objects:', error.message);
  }
}

// Run the configuration
async function main() {
  await configurePublicAccess();
  
  console.log('\n🤔 Do you want to make existing objects public? This may take a while...');
  console.log('💡 You can run this script again with --existing-objects flag to process existing objects');
  
  if (process.argv.includes('--existing-objects')) {
    await makeExistingObjectsPublic();
  } else {
    console.log('⏭️  Skipping existing objects. Run with --existing-objects to process them.');
  }
}

main().catch(console.error);
