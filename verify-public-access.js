const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

/**
 * Quick verification tool to check if Contabo bucket is publicly accessible
 * Run this after configuring public access via Contabo web interface
 */

async function quickVerifyPublicAccess() {
  console.log("🔍 Quick Contabo Public Access Verification");
  console.log("=" .repeat(50));

  // Test URLs from our previous uploads
  const testUrls = [
    "https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/test/url-format/1759763707793_url-format-test.txt",
    "https://usc1.contabostorage.com/yoraa-contabo-s3-bucket/test/public-access-test/1759763615185_contabo-test-file.txt"
  ];

  console.log("🧪 Testing existing uploaded files...\n");

  for (let i = 0; i < testUrls.length; i++) {
    const url = testUrls[i];
    const fileName = url.split('/').pop();
    
    console.log(`${i + 1}. Testing: ${fileName}`);
    console.log(`   URL: ${url}`);
    
    try {
      // Test with curl
      const curlCommand = `curl -s -o /dev/null -w "%{http_code}" "${url}"`;
      const { stdout } = await execAsync(curlCommand);
      const httpStatus = parseInt(stdout.trim());
      
      if (httpStatus === 200) {
        console.log(`   ✅ SUCCESS: HTTP ${httpStatus} - File is publicly accessible!`);
        
        // Get the actual content to verify
        const contentCommand = `curl -s "${url}"`;
        const { stdout: content } = await execAsync(contentCommand);
        console.log(`   📄 Content preview: ${content.substring(0, 50)}...`);
        
      } else if (httpStatus === 401) {
        console.log(`   ❌ UNAUTHORIZED: HTTP ${httpStatus} - Bucket not public yet`);
        console.log(`   💡 Go to Contabo dashboard and click "Make public" on your bucket`);
        
      } else if (httpStatus === 404) {
        console.log(`   ⚠️  NOT FOUND: HTTP ${httpStatus} - File doesn't exist (might have been cleaned up)`);
        
      } else {
        console.log(`   ❓ UNKNOWN: HTTP ${httpStatus} - Unexpected response`);
      }
      
    } catch (error) {
      console.log(`   💥 ERROR: ${error.message}`);
    }
    
    console.log(); // Empty line for readability
  }

  // Provide next steps
  console.log("🎯 What This Means:");
  console.log("=" .repeat(50));
  
  console.log("✅ HTTP 200 = SUCCESS: Your bucket is public! URLs work!");
  console.log("❌ HTTP 401 = FAILED: Need to make bucket public in Contabo dashboard");
  console.log("⚠️  HTTP 404 = INFO: Test files not found (normal if cleaned up)");
  
  console.log("\n📋 Next Steps:");
  console.log("1. If you see HTTP 401: Go to Contabo dashboard and make bucket public");
  console.log("2. If you see HTTP 200: Your configuration is working! 🎉");
  console.log("3. Upload new files and test the URLs");
  
  console.log("\n🌐 Manual Testing:");
  console.log("Copy any of the above URLs and paste in your browser");
  console.log("If bucket is public, you'll see the file content");
  console.log("If bucket is private, you'll see an error");
}

// Export for use in other files
module.exports = { quickVerifyPublicAccess };

// Run if called directly
if (require.main === module) {
  quickVerifyPublicAccess()
    .then(() => {
      console.log("\n🏁 Verification complete!");
    })
    .catch((error) => {
      console.error("💥 Verification failed:", error.message);
    });
}
