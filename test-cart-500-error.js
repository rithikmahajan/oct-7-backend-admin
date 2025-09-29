// Focused test to reproduce the 500 error with actual database data
const axios = require('axios');

async function testCartError() {
    console.log('🧪 Testing Cart Creation with Real Database Data...\n');

    // Using actual data from the database
    const testData = {
        itemId: "68d5f7ba94c4a6d27c088ff8",
        size: "XS", 
        sku: "TSHIRT-COTTON-XS-001",
        quantity: 1
    };

    // We'll test with an invalid token first to trigger authentication
    // Then the enhanced error logging will show us what's happening
    console.log('📋 Test Data:');
    console.log('Item ID:', testData.itemId);
    console.log('Size:', testData.size);
    console.log('SKU:', testData.sku);
    console.log('Quantity:', testData.quantity);
    console.log();

    // Test 1: Invalid token (should get 401/403)
    console.log('Test 1: Testing with invalid token...');
    try {
        const response = await axios.post('http://localhost:8080/api/cart/', testData, {
            headers: {
                'Authorization': 'Bearer invalid-token',
                'Content-Type': 'application/json'
            }
        });

        console.log('Unexpected success with invalid token:', response.status);

    } catch (error) {
        const status = error.response?.status;
        const data = error.response?.data;
        
        console.log(`Expected error with invalid token - Status: ${status}`);
        if (data) {
            console.log('Error details:', JSON.stringify(data, null, 2));
        }
    }

    console.log('\n' + '='.repeat(50) + '\n');

    // Test 2: Valid token format but user doesn't exist
    console.log('Test 2: Testing with valid token format but non-existent user...');
    
    // Create a valid JWT token format with a non-existent user ID
    const jwt = require('jsonwebtoken');
    const fakeToken = jwt.sign(
        { userId: '60f1b2e4c8d4f83a2b123456' }, // Fake user ID
        process.env.SECRET_KEY || 'test-secret-key',
        { expiresIn: '1h' }
    );

    try {
        const response = await axios.post('http://localhost:8080/api/cart/', testData, {
            headers: {
                'Authorization': `Bearer ${fakeToken}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('Unexpected success with fake user:', response.status);

    } catch (error) {
        const status = error.response?.status;
        const data = error.response?.data;
        
        console.log(`Result with fake user - Status: ${status}`);
        if (data) {
            console.log('Error details:', JSON.stringify(data, null, 2));
        }
        
        if (status === 500) {
            console.log('\n🔍 This might be our 500 error! Check server logs for detailed debugging information.');
        }
    }

    console.log('\n' + '='.repeat(50) + '\n');

    // Test 3: Valid token with real user ID
    console.log('Test 3: Testing with real user ID from database...');
    
    const realUserToken = jwt.sign(
        { userId: '68c3c4cfaae08d4ea71a0281' }, // Real user ID from DB check
        process.env.SECRET_KEY || 'test-secret-key',
        { expiresIn: '1h' }
    );

    try {
                const authResponse = await axios.post('http://localhost:8080/api/auth/login/firebase', authData);

        console.log('✅ Success with real user!');
        console.log('Status:', response.status);
        console.log('Data:', JSON.stringify(response.data, null, 2));

    } catch (error) {
        const status = error.response?.status;
        const data = error.response?.data;
        
        console.log(`❌ Error with real user - Status: ${status}`);
        if (data) {
            console.log('Error details:', JSON.stringify(data, null, 2));
        }
        
        if (status === 500) {
            console.log('\n🔍 500 Error found! The enhanced logging in CartController should show detailed information in your server console.');
            console.log('Check the server logs for:');
            console.log('- User ID verification result');
            console.log('- Item lookup result'); 
            console.log('- Size/SKU validation result');
            console.log('- Database operation details');
            console.log('- Full error stack trace');
        }
    }

    console.log('\n📝 Complete! Check your server console for detailed error logs from the enhanced CartController.');
}

// Make sure we have the JWT library
try {
    require('jsonwebtoken');
    testCartError();
} catch (e) {
    console.log('❌ JWT library not found. Installing...');
    console.log('Run: npm install jsonwebtoken');
    console.log('Then run this script again.');
}
