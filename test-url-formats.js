const { uploadMultipart, getPublicUrl, getVirtualHostedUrl } = require("./src/utils/S3");
require("dotenv").config();

/**
 * Comprehensive test for Contabo public URLs
 * Tests both path-style and virtual-hosted-style URLs
 */

async function testBothUrlFormats() {
  console.log("🧪 Testing Contabo S3 URL Formats...");
  console.log("=" .repeat(60));

  try {
    // Create test file
    const testContent = `Contabo S3 Test - ${new Date().toISOString()}`;
    const testFile = {
      originalname: "url-format-test.txt",
      mimetype: "text/plain",
      buffer: Buffer.from(testContent, "utf8"),
    };

    console.log("📤 Uploading test file...");
    const uploadedUrl = await uploadMultipart(testFile, "test", "url-format");
    console.log(`✅ Upload successful: ${uploadedUrl}`);

    // Extract the filename for testing different URL formats
    const fileName = uploadedUrl.split('/').slice(-3).join('/'); // Get folder/subfolder/filename
    
    console.log("\n🔗 Testing different URL formats:");
    console.log(`📁 File path: ${fileName}`);

    // Test 1: Path-style URL (current default)
    console.log("\n1️⃣ Testing Path-Style URL:");
    const pathStyleUrl = getPublicUrl(fileName);
    console.log(`   URL: ${pathStyleUrl}`);
    
    // Test 2: Virtual-hosted-style URL
    console.log("\n2️⃣ Testing Virtual-Hosted-Style URL:");
    const virtualHostedUrl = getVirtualHostedUrl(fileName);
    console.log(`   URL: ${virtualHostedUrl}`);

    // Test both URLs with curl (more reliable than fetch for initial testing)
    console.log("\n🧪 Testing URL accessibility...");
    
    const testResults = [];

    // Test path-style URL
    console.log("\n   Testing path-style URL with curl...");
    try {
      const { exec } = require('child_process');
      const { promisify } = require('util');
      const execAsync = promisify(exec);
      
      const curlCommand = `curl -s -o /dev/null -w "%{http_code}" "${pathStyleUrl}"`;
      const { stdout } = await execAsync(curlCommand);
      const httpStatus = parseInt(stdout.trim());
      
      testResults.push({
        type: 'path-style',
        url: pathStyleUrl,
        httpStatus,
        success: httpStatus === 200,
      });
      
      console.log(`   📊 Path-style result: HTTP ${httpStatus} ${httpStatus === 200 ? '✅ SUCCESS' : '❌ FAILED'}`);
      
    } catch (error) {
      testResults.push({
        type: 'path-style',
        url: pathStyleUrl,
        error: error.message,
        success: false,
      });
      console.log(`   ❌ Path-style test failed: ${error.message}`);
    }

    // Test virtual-hosted-style URL
    console.log("\n   Testing virtual-hosted URL with curl...");
    try {
      const { exec } = require('child_process');
      const { promisify } = require('util');
      const execAsync = promisify(exec);
      
      const curlCommand = `curl -s -o /dev/null -w "%{http_code}" "${virtualHostedUrl}"`;
      const { stdout } = await execAsync(curlCommand);
      const httpStatus = parseInt(stdout.trim());
      
      testResults.push({
        type: 'virtual-hosted',
        url: virtualHostedUrl,
        httpStatus,
        success: httpStatus === 200,
      });
      
      console.log(`   📊 Virtual-hosted result: HTTP ${httpStatus} ${httpStatus === 200 ? '✅ SUCCESS' : '❌ FAILED'}`);
      
    } catch (error) {
      testResults.push({
        type: 'virtual-hosted',
        url: virtualHostedUrl,
        error: error.message,
        success: false,
      });
      console.log(`   ❌ Virtual-hosted test failed: ${error.message}`);
    }

    // Analyze results
    console.log("\n📊 Test Results Summary:");
    console.log("=" .repeat(60));
    
    const successfulTests = testResults.filter(r => r.success);
    const failedTests = testResults.filter(r => !r.success);
    
    if (successfulTests.length > 0) {
      console.log("✅ WORKING URL FORMATS:");
      successfulTests.forEach(test => {
        console.log(`   ${test.type}: HTTP ${test.httpStatus}`);
        console.log(`   ${test.url}`);
      });
      
      // Recommend the best format
      const pathStyleWorking = successfulTests.find(t => t.type === 'path-style');
      const virtualHostedWorking = successfulTests.find(t => t.type === 'virtual-hosted');
      
      if (pathStyleWorking && virtualHostedWorking) {
        console.log("\n🎯 RECOMMENDATION: Both formats work! Using path-style as default.");
      } else if (pathStyleWorking) {
        console.log("\n🎯 RECOMMENDATION: Use path-style URLs (current default)");
      } else if (virtualHostedWorking) {
        console.log("\n🎯 RECOMMENDATION: Switch to virtual-hosted URLs");
        console.log("   Update your S3.js getPublicUrl function to use virtual-hosted format");
      }
    }
    
    if (failedTests.length > 0) {
      console.log("\n❌ FAILED URL FORMATS:");
      failedTests.forEach(test => {
        console.log(`   ${test.type}: ${test.error || `HTTP ${test.httpStatus}`}`);
      });
    }
    
    // Manual testing instructions
    console.log("\n🔧 Manual Testing:");
    console.log("Copy and paste these URLs in your browser to test manually:");
    testResults.forEach(test => {
      console.log(`\n${test.type.toUpperCase()}:`);
      console.log(test.url);
    });
    
    // Configuration recommendations
    console.log("\n⚙️  Configuration Status:");
    if (successfulTests.length > 0) {
      console.log("✅ Your Contabo bucket is configured for public access");
      console.log("✅ Media files will be publicly accessible");
      console.log("✅ URLs are permanent (no expiry)");
      
      console.log("\n📝 For your application:");
      console.log("1. The current configuration is working");
      console.log("2. Uploaded files will be publicly accessible");
      console.log("3. Use the working URL format for all media");
      console.log("4. URLs can be used directly in img tags, video players, etc.");
      
    } else {
      console.log("❌ Public access is not working properly");
      console.log("\n🔧 Troubleshooting steps:");
      console.log("1. Check bucket policy allows public read access");
      console.log("2. Verify public access block settings are disabled");
      console.log("3. Ensure files are uploaded with public-read ACL");
      console.log("4. Contact Contabo support for assistance");
    }
    
    return {
      success: successfulTests.length > 0,
      workingFormats: successfulTests.map(t => t.type),
      results: testResults,
    };
    
  } catch (error) {
    console.error("💥 Test failed:", error.message);
    return {
      success: false,
      error: error.message,
    };
  }
}

// Run the test
if (require.main === module) {
  testBothUrlFormats()
    .then((result) => {
      console.log("\n🏁 Test completed");
      if (result.success) {
        console.log("🎉 SUCCESS: Public URLs are working!");
      } else {
        console.log("⚠️  FAILED: Public access needs configuration");
      }
    })
    .catch((error) => {
      console.error("💥 Test crashed:", error.message);
    });
}

module.exports = { testBothUrlFormats };
