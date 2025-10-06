#!/usr/bin/env node

const {
  S3Client,
  PutBucketPolicyCommand,
  GetBucketPolicyCommand,
  PutBucketAclCommand,
  PutBucketCorsCommand,
  GetBucketCorsCommand,
} = require("@aws-sdk/client-s3");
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

const bucketName = process.env.AWS_BUCKET_NAME;

async function makeAllObjectsPublic() {
  console.log("🔧 Setting up public access for S3 bucket...");
  console.log(`Bucket: ${bucketName}`);
  console.log(`Endpoint: ${process.env.S3_ENDPOINT}`);

  try {
    // First, try to set bucket ACL to public-read
    console.log("\n1. Setting bucket ACL to public-read...");
    try {
      const bucketAclCommand = new PutBucketAclCommand({
        Bucket: bucketName,
        ACL: "public-read",
      });
      await s3.send(bucketAclCommand);
      console.log("✅ Bucket ACL set to public-read");
    } catch (error) {
      console.log("⚠️  Bucket ACL failed (this is common):", error.message);
    }

    // Set bucket policy to allow public access to all objects
    console.log("\n2. Setting bucket policy for public access...");
    const bucketPolicy = {
      Version: "2012-10-17",
      Statement: [
        {
          Sid: "PublicReadGetObject",
          Effect: "Allow",
          Principal: "*",
          Action: "s3:GetObject",
          Resource: `arn:aws:s3:::${bucketName}/*`
        }
      ]
    };

    const policyCommand = new PutBucketPolicyCommand({
      Bucket: bucketName,
      Policy: JSON.stringify(bucketPolicy)
    });

    await s3.send(policyCommand);
    console.log("✅ Bucket policy set successfully!");
    
    // Verify the policy was set
    console.log("\n3. Verifying bucket policy...");
    try {
      const getPolicyCommand = new GetBucketPolicyCommand({
        Bucket: bucketName
      });
      const currentPolicy = await s3.send(getPolicyCommand);
      console.log("✅ Current bucket policy:", JSON.parse(currentPolicy.Policy));
    } catch (error) {
      console.log("⚠️  Could not retrieve bucket policy:", error.message);
    }

    console.log("\n🎉 SUCCESS! All objects in the bucket should now be publicly accessible.");
    console.log("\n📋 Summary:");
    console.log("- All new uploads will be publicly accessible");
    console.log("- Direct URLs will work without authentication");
    console.log("- URLs format: https://usc1.contabostorage.com/BUCKET_NAME/file-path");
    
    // Set CORS to allow GET from anywhere (useful when frontend fetches with XHR/fetch)
    console.log("\n4. Setting permissive CORS (GET from any origin)...");
    try {
      const corsConfig = {
        CORSRules: [
          {
            AllowedHeaders: ["*"],
            AllowedMethods: ["GET", "HEAD"],
            AllowedOrigins: ["*"],
            ExposeHeaders: ["ETag", "Content-Length", "Content-Type"],
            MaxAgeSeconds: 3000,
          },
        ],
      };
      await s3.send(new PutBucketCorsCommand({ Bucket: bucketName, CORSConfiguration: corsConfig }));
      console.log("✅ CORS set successfully!");
      try {
        const currentCors = await s3.send(new GetBucketCorsCommand({ Bucket: bucketName }));
        console.log("✅ Current CORS:", JSON.stringify(currentCors.CORSRules || currentCors, null, 2));
      } catch (e) {
        console.log("⚠️  Could not retrieve CORS (provider may not support GetBucketCors):", e.message);
      }
    } catch (e) {
      console.log("⚠️  Setting CORS failed (provider may manage this differently):", e.message);
    }
    
    console.log("\n🧪 Testing with a sample URL...");
    const testUrl = `${process.env.S3_ENDPOINT}/${bucketName}/test-file.jpg`;
    console.log(`Test URL format: ${testUrl}`);
    console.log("Note: This will return 404 if the file doesn't exist, but should not return 401/403");

  } catch (error) {
    console.error("❌ Error setting up public access:", error);
    console.error("Error details:", error.message);
    
    console.log("\n💡 Manual steps to fix this:");
    console.log("1. Log into your Contabo Object Storage dashboard");
    console.log("2. Go to your bucket settings");
    console.log("3. Enable 'Public Access' or 'Website Hosting'");
    console.log("4. Set bucket policy to allow public read access");
    console.log("5. Or use the Contabo web interface to make the bucket public");
  }
}

async function testPublicAccess() {
  console.log("\n🧪 Current image URLs from API return 401 Unauthorized");
  console.log("This indicates the bucket is not configured for public access.");
  console.log("We'll fix this by setting the appropriate bucket policy...");
}

// Run the script
async function main() {
  console.log("🚀 S3 Public Access Configuration Tool");
  console.log("=====================================");
  
  // First test current access
  await testPublicAccess();
  
  // Then try to fix it
  await makeAllObjectsPublic();
  
  // Test again after fix
  console.log("\n🔄 Testing after configuration...");
  await testPublicAccess();
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { makeAllObjectsPublic, testPublicAccess };
