const axios = require('axios');

async function testCartCreation() {
    console.log('🧪 Testing Cart Creation with Enhanced Error Logging...\n');

    // Test data - you'll need to replace these with actual values from your database
    const testData = {
        itemId: "66fff80eca6cc400131b6b0f", // Replace with actual item ID
        size: "M",
        sku: "test-sku-m", // Replace with actual SKU
        quantity: 1
    };

    // You'll need to replace this with a valid JWT token
    const authToken = "your-jwt-token-here";

    try {
        console.log('📋 Test Data:');
        console.log('Item ID:', testData.itemId);
        console.log('Size:', testData.size);
        console.log('SKU:', testData.sku);
        console.log('Quantity:', testData.quantity);
        console.log();

        const response = await axios.post('http://localhost:3000/api/cart/', testData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('✅ Success Response:');
        console.log('Status:', response.status);
        console.log('Data:', JSON.stringify(response.data, null, 2));

    } catch (error) {
        console.log('❌ Error Response:');
        console.log('Status:', error.response?.status);
        
        if (error.response?.data) {
            console.log('Error Data:', JSON.stringify(error.response.data, null, 2));
        }
        
        if (error.message) {
            console.log('Error Message:', error.message);
        }

        // Check server logs for detailed error information
        console.log('\n📝 Check your server console for detailed error logs including:');
        console.log('- User ID verification');
        console.log('- Item validation details');
        console.log('- Size/SKU validation');
        console.log('- Database operation results');
        console.log('- Full error stack trace');
    }
}

// Instructions for running this test
console.log('📋 Instructions:');
console.log('1. Replace the testData values with actual item ID, size, and SKU from your database');
console.log('2. Replace authToken with a valid JWT token from your app');
console.log('3. Make sure your server is running on localhost:3000');
console.log('4. Run: node debug-cart-creation.js');
console.log('5. Check both this output AND your server console logs\n');

testCartCreation();
