const axios = require('axios');
const { uploadMultipart } = require('./src/utils/S3');
require('dotenv').config();

async function diagnoseProblem() {
    console.log('🔍 Diagnosing S3 Public Image Access...\n');
    
    // 1. Check environment variables
    console.log('1. Environment Configuration:');
    console.log(`   S3_ENDPOINT: ${process.env.S3_ENDPOINT}`);
    console.log(`   AWS_BUCKET_NAME: ${process.env.AWS_BUCKET_NAME}`);
    console.log(`   AWS_REGION: ${process.env.AWS_REGION}`);
    console.log(`   AWS_ACCESS_KEY_ID: ${process.env.AWS_ACCESS_KEY_ID ? 'Set' : 'Not Set'}`);
    console.log(`   AWS_SECRET_ACCESS_KEY: ${process.env.AWS_SECRET_ACCESS_KEY ? 'Set' : 'Not Set'}\n`);
    
    // 2. Test existing image URLs from the API
    console.log('2. Testing existing image URLs from API...');
    try {
        const response = await axios.get('http://localhost:8001/api/v1/categories');
        const categories = response.data.data;
        
        if (categories && categories.length > 0) {
            const firstCategory = categories[0];
            console.log(`   Testing URL: ${firstCategory.image}`);
            
            try {
                const imageResponse = await axios.get(firstCategory.image, { timeout: 10000 });
                console.log(`   ✅ Image accessible! Status: ${imageResponse.status}`);
                console.log(`   Content-Type: ${imageResponse.headers['content-type']}`);
            } catch (imageError) {
                console.log(`   ❌ Image not accessible! Status: ${imageError.response?.status}`);
                console.log(`   Error: ${imageError.message}`);
                
                // Try to understand the error
                if (imageError.response?.status === 401) {
                    console.log('   🔍 401 Unauthorized - Bucket policy or ACL issue');
                } else if (imageError.response?.status === 403) {
                    console.log('   🔍 403 Forbidden - Permission issue');
                } else if (imageError.response?.status === 404) {
                    console.log('   🔍 404 Not Found - File might not exist');
                }
            }
        } else {
            console.log('   No categories found to test');
        }
    } catch (apiError) {
        console.log(`   ❌ API Error: ${apiError.message}`);
    }
    
    console.log('\n3. Bucket Public URL Structure:');
    const sampleFileName = 'categories/test/sample-image.jpg';
    const expectedUrl = `${process.env.S3_ENDPOINT}/${process.env.AWS_BUCKET_NAME}/${sampleFileName}`;
    console.log(`   Expected format: ${expectedUrl}`);
    
    console.log('\n4. Recommendations:');
    console.log('   For Contabo S3 public access, ensure:');
    console.log('   - Bucket policy allows public GetObject');
    console.log('   - Objects are uploaded with public-read ACL');
    console.log('   - No bucket-level public access blocks');
    console.log('   - Correct endpoint URL format');
    
    console.log('\n5. Testing bucket access (if possible):');
    try {
        // Try to access the bucket root
        const bucketUrl = `${process.env.S3_ENDPOINT}/${process.env.AWS_BUCKET_NAME}/`;
        console.log(`   Checking bucket root: ${bucketUrl}`);
        const bucketResponse = await axios.get(bucketUrl, { timeout: 5000 });
        console.log(`   ✅ Bucket accessible! Status: ${bucketResponse.status}`);
    } catch (bucketError) {
        console.log(`   ❌ Bucket not publicly accessible: ${bucketError.response?.status || bucketError.message}`);
        console.log('   This is expected behavior for properly configured buckets');
    }
}

diagnoseProblem().catch(console.error);
