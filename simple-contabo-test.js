const { uploadMultipart, generatePermanentUrl } = require("./src/utils/S3");
require("dotenv").config();

/**
 * Simple test to verify Contabo S3 public access is working
 * This uploads a test file and verifies it's publicly accessible
 */

async function testUploadAndAccess() {
  console.log("🧪 Testing Contabo S3 Upload and Public Access...");
  console.log("=" .repeat(60));

  try {
    // Create a test file
    const testContent = `🚀 Test file created at ${new Date().toISOString()}
📝 This file tests public access to Contabo Object Storage
✅ If you can read this via a public URL, the configuration is working!

Bucket: ${process.env.AWS_BUCKET_NAME}
Endpoint: ${process.env.S3_ENDPOINT}
Region: ${process.env.AWS_REGION}`;

    const testFile = {
      originalname: "contabo-test-file.txt",
      mimetype: "text/plain",
      buffer: Buffer.from(testContent, "utf8"),
    };

    console.log("📤 Uploading test file...");
    console.log(`File: ${testFile.originalname}`);
    console.log(`Size: ${testFile.buffer.length} bytes`);

    // Upload the file
    const publicUrl = await uploadMultipart(testFile, "test", "public-access-test");
    
    console.log("\n✅ Upload successful!");
    console.log(`🔗 Public URL: ${publicUrl}`);

    // Test the public URL
    console.log("\n🌐 Testing public access...");
    
    try {
      const response = await fetch(publicUrl);
      
      if (response.ok) {
        const content = await response.text();
        console.log("✅ SUCCESS: Public access is working!");
        console.log(`📄 HTTP Status: ${response.status} ${response.statusText}`);
        console.log(`📊 Content Length: ${content.length} characters`);
        console.log("\n📋 Retrieved content preview:");
        console.log("-" .repeat(40));
        console.log(content.substring(0, 200) + (content.length > 200 ? "..." : ""));
        console.log("-" .repeat(40));
        
        console.log("\n🎉 CONFIGURATION SUCCESSFUL!");
        console.log("✅ Your Contabo S3 bucket is properly configured for public access");
        console.log("✅ Media files will be publicly accessible without expiry");
        console.log("✅ URLs are permanent and don't require authentication");
        
        return {
          success: true,
          publicUrl,
          httpStatus: response.status,
          contentLength: content.length,
        };
        
      } else {
        console.log(`❌ Public access failed: HTTP ${response.status} ${response.statusText}`);
        console.log(`🔗 URL tested: ${publicUrl}`);
        
        // Try to provide helpful diagnostics
        console.log("\n🔧 Troubleshooting:");
        console.log("1. Check if your bucket policy allows public read access");
        console.log("2. Verify that public access block settings are disabled");
        console.log("3. Ensure bucket ACL is set to public-read");
        console.log("4. Try accessing the URL in a browser incognito window");
        
        return {
          success: false,
          publicUrl,
          httpStatus: response.status,
          error: `HTTP ${response.status} ${response.statusText}`,
        };
      }
      
    } catch (fetchError) {
      console.log("❌ Network error testing public URL:", fetchError.message);
      console.log(`🔗 URL: ${publicUrl}`);
      
      console.log("\n🔧 Possible issues:");
      console.log("1. Network connectivity problems");
      console.log("2. Incorrect endpoint configuration");
      console.log("3. DNS resolution issues");
      console.log("4. Contabo service temporary unavailability");
      
      return {
        success: false,
        publicUrl,
        error: fetchError.message,
      };
    }

  } catch (uploadError) {
    console.log("❌ Upload failed:", uploadError.message);
    
    console.log("\n🔧 Upload troubleshooting:");
    console.log("1. Check your Contabo credentials in .env file");
    console.log("2. Verify bucket name exists and is accessible");
    console.log("3. Ensure endpoint URL is correct");
    console.log("4. Check network connectivity to Contabo");
    
    return {
      success: false,
      error: uploadError.message,
    };
  }
}

// Run the test
if (require.main === module) {
  testUploadAndAccess()
    .then((result) => {
      console.log("\n🏁 Test completed");
      if (result.success) {
        console.log("🎯 Result: SUCCESS - Ready for production!");
        process.exit(0);
      } else {
        console.log("⚠️  Result: FAILED - Please review configuration");
        process.exit(1);
      }
    })
    .catch((error) => {
      console.error("💥 Test crashed:", error.message);
      process.exit(1);
    });
}

module.exports = { testUploadAndAccess };
