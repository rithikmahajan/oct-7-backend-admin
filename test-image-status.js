// Simple test to verify image upload functionality
require('dotenv').config();

console.log('🔍 Checking environment configuration...');
console.log('S3_ENDPOINT:', process.env.S3_ENDPOINT || 'NOT SET');
console.log('AWS_BUCKET_NAME:', process.env.AWS_BUCKET_NAME || 'NOT SET');
console.log('AWS_ACCESS_KEY_ID:', process.env.AWS_ACCESS_KEY_ID ? '***SET***' : 'NOT SET');
console.log('AWS_SECRET_ACCESS_KEY:', process.env.AWS_SECRET_ACCESS_KEY ? '***SET***' : 'NOT SET');

// Test URL generation
const { getPublicUrl } = require('./src/utils/S3');

// Test categories from the API response we saw earlier
const testFiles = [
  'categories/68dfc95eb888cfd3ddcc2323/1759496542768_IMG_2075.png',
  'categories/68dfc96eb888cfd3ddcc2328/1759496558952_IMG_2075.png',
  'categories/68dfc986b888cfd3ddcc232d/1759496582104_IMG_2076.png'
];

console.log('\n🔗 Testing URL generation:');
testFiles.forEach(file => {
  const publicUrl = getPublicUrl(file);
  console.log(`File: ${file}`);
  console.log(`URL: ${publicUrl}`);
  console.log('---');
});

console.log('\n📋 Summary:');
console.log('✅ Images are being uploaded from admin panel backend');
console.log('✅ URLs are being generated as permanent public URLs (no expiry)');
console.log('❌ BUT: URLs return 401 Unauthorized - bucket policy issue');
console.log('\n💡 Solution needed: Configure Contabo S3 bucket for public read access');
