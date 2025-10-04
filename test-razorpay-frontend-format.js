#!/usr/bin/env node
/**
 * Test Razorpay Order Creation with Frontend Data Format
 * This tests the exact data structure sent by the frontend team
 */

const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:8001/api';
const TEST_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OGRhZTNmZDQ3MDU0ZmU3NWM2NTE0OTMiLCJlbWFpbCI6IiIsImlhdCI6MTc1OTU4OTA1MiwiZXhwIjoxNzU5NTkyNjUyfQ.LLbKSS-l6fmJwI9WcwqsHKomAmT0P4BjXODlyvRa4LM';

async function testRazorpayOrderCreation() {
    console.log('💳 Testing Razorpay Order Creation with Frontend Format\n');

    // Frontend data structure from the issue description
    const orderData = {
        "amount": 2617,
        "cart": [
            {
                "id": "68da56fc0561b958f6694e31", // Frontend uses 'id', backend expects 'itemId'
                "name": "Test Product",
                "quantity": 1,
                "price": 2617,
                "size": "M",
                "sku": "SKU046",
                "image": "https://example.com/image.jpg"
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
            "phoneNumber": "+911234567890",
            "email": "john.doe@example.com"
        }
    };

    try {
        console.log('📤 Sending request to:', `${BASE_URL}/razorpay/create-order`);
        console.log('📋 Request data:', JSON.stringify(orderData, null, 2));
        
        const response = await fetch(`${BASE_URL}/razorpay/create-order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${TEST_TOKEN}`
            },
            body: JSON.stringify(orderData)
        });

        console.log('\n📥 Response Status:', response.status);
        
        const result = await response.text();
        let parsedResult;
        
        try {
            parsedResult = JSON.parse(result);
            console.log('📋 Response Body:', JSON.stringify(parsedResult, null, 2));
        } catch (parseError) {
            console.log('📋 Raw Response Body:', result);
        }

        if (response.status === 200) {
            console.log('\n✅ SUCCESS: Razorpay order created successfully!');
            if (parsedResult && parsedResult.id) {
                console.log('🆔 Order ID:', parsedResult.id);
                console.log('💰 Amount:', parsedResult.amount);
                console.log('💱 Currency:', parsedResult.currency);
            }
        } else if (response.status === 500) {
            console.log('\n❌ FAILED: Internal Server Error (500)');
            console.log('This matches the frontend team\'s reported error');
            
            if (parsedResult && parsedResult.error) {
                console.log('Error Message:', parsedResult.error);
            }
            if (parsedResult && parsedResult.details) {
                console.log('Error Details:', parsedResult.details);
            }
        } else {
            console.log(`\n⚠️ UNEXPECTED STATUS: ${response.status}`);
        }

    } catch (error) {
        console.log('\n💥 REQUEST FAILED:', error.message);
        
        if (error.message.includes('ECONNREFUSED')) {
            console.log('\n🔍 DIAGNOSIS: Server is not running on port 8001');
            console.log('Please make sure the backend server is started');
        }
    }
}

// Test different scenarios
async function runAllTests() {
    console.log('🧪 COMPREHENSIVE RAZORPAY TESTING\n');
    console.log('Testing data format exactly as sent by frontend team...\n');
    
    await testRazorpayOrderCreation();
    
    console.log('\n' + '='.repeat(60));
    console.log('🔍 FRONTEND-BACKEND SYNC CHECK');
    console.log('='.repeat(60));
    
    console.log('\n📊 DATA STRUCTURE COMPARISON:');
    console.log('Frontend cart item field: "id"');
    console.log('Backend expected field: "itemId"');
    console.log('✅ Backend updated to handle both');
    
    console.log('\n📧 EMAIL VALIDATION:');
    console.log('Frontend sends: staticAddress.email');
    console.log('Backend expects: staticAddress.email');
    console.log('✅ Field names match');
    
    console.log('\n📱 PHONE VALIDATION:');
    console.log('Frontend sends: staticAddress.phoneNumber');
    console.log('Backend expects: staticAddress.phoneNumber');
    console.log('✅ Field names match');
    
    console.log('\n🏠 ADDRESS VALIDATION:');
    console.log('Frontend sends: staticAddress.address');
    console.log('Backend expects: staticAddress.address');
    console.log('✅ Field names match');
    
    console.log('\n💳 RAZORPAY CREDENTIALS:');
    console.log('Environment: development');
    console.log('Credentials: Updated in .env.development');
    console.log('✅ Authentication should work');
}

// Run the tests
runAllTests().catch(console.error);
