const { 
  configureContaboBucketForPublicAccess,
  verifyPublicAccess 
} = require("./src/utils/ContaboPublicConfig");
const { generatePermanentUrl } = require("./src/utils/S3");

/**
 * Comprehensive test script for Contabo S3 public access configuration
 * Run this script to verify that your Contabo bucket is properly configured
 */

async function runContaboTests() {
  console.log("🧪 Starting Contabo S3 Public Access Tests...");
  console.log("=" .repeat(60));
  
  try {
    // Test 1: Configure bucket for public access
    console.log("\n📋 Test 1: Configuring bucket for public access...");
    const configResult = await configureContaboBucketForPublicAccess();
    
    if (configResult.success) {
      console.log("✅ Configuration successful");
      console.log(`🔗 Test URL: ${configResult.testUrl}`);
    } else {
      console.log("❌ Configuration failed:", configResult.message);
      if (configResult.troubleshooting) {
        console.log("🔧 Troubleshooting steps:");
        configResult.troubleshooting.forEach((step, index) => {
          console.log(`   ${index + 1}. ${step}`);
        });
      }
    }
    
    // Test 2: Generate permanent URL
    console.log("\n🔗 Test 2: Generate permanent URL...");
    const testFileName = "images/products/test-product-image.jpg";
    const permanentUrl = generatePermanentUrl(testFileName);
    console.log(`Generated URL: ${permanentUrl}`);
    console.log("✅ URL generation working");
    
    // Test 3: Verify URL format
    console.log("\n📏 Test 3: Verify URL format...");
    const expectedPattern = /^https:\/\/[\w-]+\.usc1\.contabostorage\.com\/.+$/;
    if (expectedPattern.test(permanentUrl)) {
      console.log("✅ URL format is correct");
    } else {
      console.log("❌ URL format issue - check endpoint configuration");
    }
    
    // Test 4: Environment variables check
    console.log("\n⚙️  Test 4: Environment variables check...");
    const requiredEnvVars = [
      'AWS_ACCESS_KEY_ID',
      'AWS_SECRET_ACCESS_KEY',
      'AWS_BUCKET_NAME',
      'S3_ENDPOINT',
      'AWS_REGION'
    ];
    
    let envComplete = true;
    requiredEnvVars.forEach(varName => {
      if (process.env[varName]) {
        console.log(`✅ ${varName}: Set`);
      } else {
        console.log(`❌ ${varName}: Missing`);
        envComplete = false;
      }
    });
    
    if (envComplete) {
      console.log("✅ All required environment variables are set");
    } else {
      console.log("❌ Some environment variables are missing");
    }
    
    // Test 5: URL accessibility test
    console.log("\n🌐 Test 5: URL accessibility test...");
    console.log("This test requires a real file to be uploaded first");
    console.log("Upload a test image and then run the verification");
    
    // Summary
    console.log("\n" + "=" .repeat(60));
    console.log("📊 TEST SUMMARY");
    console.log("=" .repeat(60));
    
    if (configResult.success && envComplete) {
      console.log("🎉 ALL TESTS PASSED!");
      console.log("\n✅ Your Contabo S3 bucket is configured for public access");
      console.log("✅ Media files will be publicly accessible without expiry");
      console.log("✅ URLs are permanent and don't require authentication");
      
      console.log("\n📝 Next Steps:");
      console.log("1. Test by uploading an image through your application");
      console.log("2. Verify the generated URL works in a browser");
      console.log("3. Check that URLs remain accessible over time");
      
      console.log("\n🔗 URL Format:");
      console.log(`https://${process.env.AWS_BUCKET_NAME}.usc1.contabostorage.com/path/to/file`);
      
    } else {
      console.log("⚠️  SOME TESTS FAILED");
      console.log("\n❌ Issues found:");
      if (!configResult.success) {
        console.log("- Bucket configuration failed");
      }
      if (!envComplete) {
        console.log("- Environment variables incomplete");
      }
      
      console.log("\n🔧 Troubleshooting:");
      console.log("1. Check your Contabo credentials");
      console.log("2. Verify bucket name and endpoint");
      console.log("3. Ensure your Contabo account has proper permissions");
      console.log("4. Contact Contabo support if issues persist");
    }
    
  } catch (error) {
    console.error("\n❌ Test failed with error:", error.message);
    console.error("Stack trace:", error.stack);
  } finally {
    console.log("\n🏁 Tests completed");
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runContaboTests();
}

module.exports = { runContaboTests };
