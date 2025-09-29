// Test script with correct JWT token format and secret key
const axios = require('axios');
const jwt = require('jsonwebtoken');

async function testCartWithCorrectToken() {
    console.log('🧪 Testing Cart Creation with Correct JWT Token...\n');

    // Create a JWT token with correct format using real secret key
    const correctToken = jwt.sign(
        { 
            _id: '68c3c4cfaae08d4ea71a0281', // Real user ID with _id field (not userId)
            firebaseUid: 'fake-firebase-uid',
            email: 'test@example.com',
            phNo: '+1234567890'
        },
        'jeN4zIPRB0AWOkx98JQFnIFefuLcjqwk', // Real SECRET_KEY from .env
        { expiresIn: '30d' }
    );

    const testData = {
        itemId: "68d5f7ba94c4a6d27c088ff8", // Real item ID
        size: "XS", 
        sku: "TSHIRT-COTTON-XS-001", // Real SKU
        quantity: 1
    };

    console.log('📋 Request Data:');
    console.log('User ID:', '68c3c4cfaae08d4ea71a0281');
    console.log('Token format: _id (not userId)');
    console.log('Item ID:', testData.itemId);
    console.log('Size:', testData.size); 
    console.log('SKU:', testData.sku);
    console.log('\n🚀 Making request to trigger enhanced error logging...\n');

    try {
        const response = await axios.post('http://localhost:8080/api/cart/', testData, {
            headers: {
                'Authorization': `Bearer ${correctToken}`,
                'Content-Type': 'application/json'
            },
            timeout: 15000
        });

        console.log('✅ SUCCESS:');
        console.log('Status:', response.status);
        console.log('Response:', JSON.stringify(response.data, null, 2));

    } catch (error) {
        console.log('❌ ERROR OCCURRED:');
        
        if (error.response) {
            console.log('Status:', error.response.status);
            console.log('Error Response:', JSON.stringify(error.response.data, null, 2));
            
            if (error.response.status === 500) {
                console.log('\n🎯 500 ERROR DETECTED!');
                console.log('This should trigger our enhanced error logging.');
                console.log('\n📝 Check your server console (nodemon terminal) for detailed logs:');
                console.log('- [CART CREATE] User ID: 68c3c4cfaae08d4ea71a0281');
                console.log('- [CART CREATE] User lookup result');
                console.log('- [CART CREATE] Item validation for ID: 68d5f7ba94c4a6d27c088ff8');
                console.log('- [CART CREATE] Size/SKU validation for XS/TSHIRT-COTTON-XS-001');
                console.log('- [CART CREATE] Database operation details');
                console.log('- [CART CREATE ERROR] Full error with stack trace');
            }
        } else if (error.request) {
            console.log('❌ No response received - server might be down');
        } else {
            console.log('❌ Request setup error:', error.message);
        }
    }

    console.log('\n🔍 If you see a 500 error above, the enhanced CartController logging');
    console.log('should show exactly what\'s failing in your server console!');
}

testCartWithCorrectToken();
