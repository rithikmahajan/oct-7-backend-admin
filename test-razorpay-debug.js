#!/usr/bin/env node
/**
 * Debug Razorpay Endpoint - Test without authentication
 * This helps identify if the issue is auth-related or data-related
 */

const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:8001/api';

async function testEndpointWithoutAuth() {
    console.log('🔍 Testing Razorpay endpoint without authentication to check data validation...\n');

    const orderData = {
        "amount": 1500,
        "cart": [
            {
                "id": "507f1f77bcf86cd799439011",
                "sku": "SKU123",
                "name": "Product Name",
                "price": 1000,
                "quantity": 1,
                "size": "M",
                "color": "Red"
            }
        ],
        "staticAddress": {
            "firstName": "John",
            "lastName": "Doe",
            "address": "123 Main Street",
            "city": "Mumbai",
            "state": "Maharashtra",
            "country": "India",
            "pinCode": "400001",
            "phoneNumber": "9876543210",
            "email": "john.doe@gmail.com"
        }
    };

    try {
        console.log('📤 Sending request to:', `${BASE_URL}/razorpay/create-order`);
        console.log('📋 Payload:', JSON.stringify(orderData, null, 2));
        
        const response = await fetch(`${BASE_URL}/razorpay/create-order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
                // No Authorization header to test data validation
            },
            body: JSON.stringify(orderData)
        });

        const result = await response.json();
        
        console.log('\n📥 RESPONSE:');
        console.log('Status:', response.status);
        console.log('Body:', JSON.stringify(result, null, 2));
        
        if (response.status === 401) {
            console.log('\n✅ EXPECTED: Authentication required (this is correct behavior)');
            console.log('🔍 This confirms the endpoint is working - the issue is authentication');
        } else if (response.status === 400) {
            console.log('\n⚠️ Data validation issue detected');
        } else {
            console.log('\n🎉 Unexpected success or different error');
        }
        
    } catch (error) {
        console.error('❌ Network/Request Error:', error.message);
    }
}

async function testWithMissingFields() {
    console.log('\n🧪 Testing with missing fields to verify validation...\n');

    const incompleteData = {
        "amount": 1500
        // Missing cart and staticAddress
    };

    try {
        const response = await fetch(`${BASE_URL}/razorpay/create-order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(incompleteData)
        });

        const result = await response.json();
        
        console.log('📥 Response for incomplete data:');
        console.log('Status:', response.status);
        console.log('Body:', JSON.stringify(result, null, 2));
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

// Run tests
testEndpointWithoutAuth().then(() => {
    return testWithMissingFields();
}).then(() => {
    console.log('\n📊 SUMMARY:');
    console.log('1. If you see 401 auth errors, the endpoint is working fine');
    console.log('2. The issue is likely expired/invalid authentication tokens');
    console.log('3. Frontend should implement token refresh logic');
    console.log('4. Check server logs for more detailed error information');
});
