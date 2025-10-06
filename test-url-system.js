const { generatePermanentUrl, generateSignedUrl, getPublicUrl } = require('./src/utils/S3');
const { refreshUrlIfNeeded, isUrlExpiringSoon } = require('./src/utils/UrlManager');

async function testUrlGeneration() {
  console.log('🧪 Testing URL Generation System...\n');
  
  // Test file key (use an existing file from your bucket)
  const testFileKey = 'categories/6707ad7df00a75cc84ac6cc9/1728624000000_sample.jpg';
  
  try {
    console.log('1️⃣ Testing Public URL Generation:');
    const publicUrl = getPublicUrl(testFileKey);
    console.log(`Public URL: ${publicUrl}`);
    
    console.log('\n2️⃣ Testing Signed URL Generation (7 days):');
    const signedUrl = await generateSignedUrl(testFileKey);
    console.log(`Signed URL: ${signedUrl.substring(0, 100)}...`);
    
    console.log('\n3️⃣ Testing Permanent URL Generation:');
    const permanentUrl = await generatePermanentUrl(testFileKey);
    console.log(`Permanent URL: ${permanentUrl.substring(0, 100)}...`);
    
    console.log('\n4️⃣ Testing URL Expiration Check:');
    const isExpiring = isUrlExpiringSoon(signedUrl);
    console.log(`Is URL expiring soon? ${isExpiring}`);
    
    console.log('\n5️⃣ Testing URL Refresh:');
    const refreshedUrl = await refreshUrlIfNeeded(signedUrl);
    console.log(`Refreshed URL: ${refreshedUrl.substring(0, 100)}...`);
    
    console.log('\n✅ All tests completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testUrlGeneration();
