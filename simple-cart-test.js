// Simple test script to trigger the 500 error with enhanced logging
const axios = require('axios');
const jwt = require('jsonwebtoken');

async function testCartWithRealData() {
    console.log('🧪 Testing Cart Creation to Trigger Enhanced Error Logging...\n');

    // Create a JWT token with a real user ID from the database
    const realUserToken = jwt.sign(
        { userId: '68c3c4cfaae08d4ea71a0281' }, // Real user ID from our DB check
        'fallback-secret-key', // Using fallback secret since we don't know the real one
        { expiresIn: '1h' }
    );

    const testData = {
        itemId: "68d5f7ba94c4a6d27c088ff8", // Real item ID
        size: "XS", 
        sku: "TSHIRT-COTTON-XS-001", // Real SKU
        quantity: 1
    };

    console.log('📋 Request Data:');
    console.log('Token (first 50 chars):', realUserToken.substring(0, 50) + '...');
    console.log('Item ID:', testData.itemId);
    console.log('Size:', testData.size); 
    console.log('SKU:', testData.sku);
    console.log('\n🚀 Making request...\n');

    try {
        const response = await axios.post('http://localhost:8080/api/cart/', testData, {
            headers: {
                'Authorization': `Bearer ${realUserToken}`,
                'Content-Type': 'application/json'
            },
            timeout: 10000
        });

        console.log('✅ SUCCESS:');
        console.log('Status:', response.status);
        console.log('Response:', JSON.stringify(response.data, null, 2));

    } catch (error) {
        console.log('❌ ERROR DETAILS:');
        
        if (error.response) {
            console.log('Status:', error.response.status);
            console.log('Status Text:', error.response.statusText);
            console.log('Headers:', error.response.headers);
            console.log('Data:', JSON.stringify(error.response.data, null, 2));
        } else if (error.request) {
            console.log('No response received');
            console.log('Request details:', error.request);
        } else {
            console.log('Error setting up request:', error.message);
        }

        console.log('\n📝 Server Console Should Show:');
        console.log('- [CART CREATE] Starting with user ID validation');
        console.log('- [CART CREATE] User lookup result');
        console.log('- [CART CREATE] Item validation result');
        console.log('- [CART CREATE] Size/SKU validation result');
        console.log('- [CART CREATE] Database operation details');
        console.log('- [CART CREATE ERROR] Full error stack trace');
        console.log('\nCheck your nodemon terminal window for these logs!');
    }
}

testCartWithRealData();
