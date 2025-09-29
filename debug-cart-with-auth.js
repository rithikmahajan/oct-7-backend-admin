const axios = require('axios');

async function testWithValidToken() {
    console.log('🧪 Testing Cart Creation with Valid Token...\n');

    // First, let's test the auth endpoint to get a valid token
    try {
        // You'll need to replace this with valid Apple Sign In data
        const authData = {
            idToken: "your-firebase-id-token-here", // Replace with actual Firebase ID token
            name: "Test User",
            email: "test@example.com"
        };

        console.log('Step 1: Testing authentication...');
        const authResponse = await axios.post('http://localhost:3000/api/auth/login-firebase', authData);
        
        if (authResponse.data && authResponse.data.token) {
            console.log('✅ Authentication successful!');
            console.log('Token received:', authResponse.data.token.substring(0, 50) + '...');
            
            // Now test cart creation with this token
            await testCartWithToken(authResponse.data.token);
        } else {
            console.log('❌ No token received from auth');
        }

    } catch (authError) {
        console.log('❌ Authentication failed:', authError.response?.data || authError.message);
        console.log('\n📋 Fallback: Testing cart with a mock JWT token...');
        
        // For testing purposes, let's try with a simple test token
        // In a real scenario, you'd get this from your app
        await testCartWithToken("test-token-for-debugging");
    }
}

async function testCartWithToken(token) {
    console.log('\nStep 2: Testing cart creation...');
    
    const cartData = {
        itemId: "66fff80eca6cc400131b6b0f", // Replace with actual item ID from your DB
        size: "M",
        sku: "test-sku-m", // Replace with actual SKU from your item
        quantity: 1
    };

    try {
        const response = await axios.post('http://localhost:3000/api/cart/', cartData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('✅ Cart creation successful!');
        console.log('Response:', JSON.stringify(response.data, null, 2));

    } catch (error) {
        console.log('❌ Cart creation failed:');
        console.log('Status:', error.response?.status);
        console.log('Error:', JSON.stringify(error.response?.data, null, 2));
        
        console.log('\n📝 This error should now be detailed in your server logs with:');
        console.log('- User verification status');
        console.log('- Item validation details');
        console.log('- Size/SKU validation results');
        console.log('- Full error stack trace');
    }
}

console.log('🔧 Quick Debug Instructions:');
console.log('1. Replace Firebase ID token with a real one from your React Native app');
console.log('2. Replace itemId and sku with actual values from your MongoDB');
console.log('3. Make sure your server is running on port 3000');
console.log('4. Check server console for detailed error logging');
console.log('=====================================\n');

testWithValidToken();
