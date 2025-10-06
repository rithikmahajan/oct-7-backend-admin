const { S3Client, ListObjectsV2Command } = require('@aws-sdk/client-s3');
require('dotenv').config();

const s3 = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

console.log('🔧 Simple S3 Test');
console.log('📦 Bucket:', process.env.AWS_BUCKET_NAME);
console.log('🌐 Endpoint:', process.env.S3_ENDPOINT);
console.log('🔑 Access Key ID:', process.env.AWS_ACCESS_KEY_ID ? 'Set' : 'Not Set');
console.log('🔐 Secret Key:', process.env.AWS_SECRET_ACCESS_KEY ? 'Set' : 'Not Set');

// Test with timeout
const testConnection = async () => {
  try {
    console.log('\n🚀 Testing connection...');
    
    const promise = s3.send(new ListObjectsV2Command({
      Bucket: process.env.AWS_BUCKET_NAME,
      MaxKeys: 1
    }));
    
    // Add timeout to prevent hanging
    const timeout = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Connection timeout after 10 seconds')), 10000)
    );
    
    const result = await Promise.race([promise, timeout]);
    
    console.log('✅ Connection successful!');
    console.log(`📊 Objects found: ${result.Contents?.length || 0}`);
    
    if (result.Contents && result.Contents.length > 0) {
      const firstObject = result.Contents[0];
      const publicUrl = `${process.env.S3_ENDPOINT}/${process.env.AWS_BUCKET_NAME}/${firstObject.Key}`;
      console.log(`🔗 Sample URL: ${publicUrl}`);
      
      // Test HTTP access
      console.log('\n🧪 Testing HTTP access...');
      const https = require('https');
      const http = require('http');
      const url = require('url');
      
      const parsedUrl = url.parse(publicUrl);
      const client = parsedUrl.protocol === 'https:' ? https : http;
      
      const httpTest = new Promise((resolve, reject) => {
        const req = client.request({
          hostname: parsedUrl.hostname,
          port: parsedUrl.port,
          path: parsedUrl.path,
          method: 'HEAD',
          timeout: 5000
        }, (res) => {
          console.log(`📡 HTTP Status: ${res.statusCode}`);
          if (res.statusCode === 200) {
            console.log('✅ Image is publicly accessible!');
          } else if (res.statusCode === 403) {
            console.log('❌ Image access denied - needs public access configuration');
          } else if (res.statusCode === 404) {
            console.log('❌ Image not found');
          } else {
            console.log(`⚠️  Unexpected status code: ${res.statusCode}`);
          }
          resolve(res.statusCode);
        });
        
        req.on('error', (error) => {
          console.log('❌ HTTP request failed:', error.message);
          reject(error);
        });
        
        req.on('timeout', () => {
          console.log('❌ HTTP request timed out');
          req.destroy();
          reject(new Error('HTTP timeout'));
        });
        
        req.end();
      });
      
      await httpTest;
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    
    if (error.message.includes('timeout')) {
      console.log('\n💡 Suggestions:');
      console.log('   - Check if the endpoint URL is correct');
      console.log('   - Verify network connectivity');
      console.log('   - Ensure firewall allows outbound connections');
    } else if (error.message.includes('credentials')) {
      console.log('\n💡 Suggestions:');
      console.log('   - Check AWS_ACCESS_KEY_ID in .env file');
      console.log('   - Check AWS_SECRET_ACCESS_KEY in .env file');
      console.log('   - Verify credentials are valid for Contabo');
    } else {
      console.log('\n💡 Error details:', error);
    }
  }
};

testConnection();
