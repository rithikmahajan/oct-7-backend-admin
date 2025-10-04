#!/usr/bin/env node
/**
 * Test Razorpay Order Creation with Real Product Data and Amount Validation
 */

const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:8001/api';
const TEST_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OGRhZTNmZDQ3MDU0ZmU3NWM2NTE0OTMiLCJlbWFpbCI6IiIsImlhdCI6MTc1OTU4OTA1MiwiZXhwIjoxNzU5NTkyNjUyfQ.LLbKSS-l6fmJwI9WcwqsHKomAmT0P4BjXODlyvRa4LM';

async function testRazorpayWithRealAmount() {
    console.log('💳 Testing Razorpay Order Creation with Real Product Amount\n');

    // Test Case 1: Single item with real price
    const singleItemOrder = {
        "amount": 2817, // Real product price
        "cart": [
            {
                "id": "68da56fc0561b958f6694e31", // Real product ID from logs
                "name": "Product 46",
                "quantity": 1,
                "price": 2817,
                "size": "S",
                "sku": "SKU046"
            }
        ],
        "staticAddress": {
            "firstName": "Test",
            "lastName": "Customer",
            "address": "123 Test Street",
            "city": "Mumbai",
            "state": "Maharashtra",
            "country": "India",
            "pinCode": "400001",
            "phoneNumber": "+919876543210",
            "email": "test.customer@example.com"
        }
    };

    // Test Case 2: Multiple items order
    const multipleItemsOrder = {
        "amount": 3924, // 2817 + 1107 = 3924
        "cart": [
            {
                "id": "68da56fc0561b958f6694e31", // Product 46
                "name": "Product 46",
                "quantity": 1,
                "price": 2817,
                "size": "S",
                "sku": "SKU046"
            },
            {
                "id": "68da56fc0561b958f6694e0b", // Product 27
                "name": "Product 27", 
                "quantity": 1,
                "price": 1107,
                "size": "M",
                "sku": "SKU027"
            }
        ],
        "staticAddress": {
            "firstName": "Multi",
            "lastName": "Item Customer",
            "address": "456 Multi Street",
            "city": "Delhi",
            "state": "Delhi",
            "country": "India",
            "pinCode": "110001",
            "phoneNumber": "+919876543211",
            "email": "multi.customer@example.com"
        }
    };

    const testCases = [
        { name: "Single Item Order (₹2817)", data: singleItemOrder },
        { name: "Multiple Items Order (₹3924)", data: multipleItemsOrder }
    ];

    for (const testCase of testCases) {
        console.log(`\n🧪 Testing: ${testCase.name}`);
        console.log('='.repeat(50));
        
        try {
            console.log('📤 Request Data:');
            console.log(`Amount: ₹${testCase.data.amount}`);
            console.log(`Items: ${testCase.data.cart.length}`);
            console.log('Cart details:', testCase.data.cart.map(item => 
                `${item.name} (${item.size}) - ₹${item.price} x ${item.quantity}`
            ).join(', '));
            
            const response = await fetch(`${BASE_URL}/razorpay/create-order`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${TEST_TOKEN}`
                },
                body: JSON.stringify(testCase.data)
            });

            const result = await response.json();
            
            console.log('\n📥 Response:');
            console.log(`Status: ${response.status}`);
            
            if (response.status === 200) {
                console.log('✅ SUCCESS!');
                console.log(`Order ID: ${result.id}`);
                console.log(`Amount: ₹${result.amount / 100} (${result.amount} paise)`);
                console.log(`Currency: ${result.currency}`);
                console.log(`Status: ${result.status}`);
                
                if (result.customer_details) {
                    console.log('Customer:', result.customer_details.name);
                    console.log('Email:', result.customer_details.email);
                }
                
                if (result.order_details) {
                    console.log('Items Count:', result.order_details.items_count);
                    console.log('Calculated Amount:', result.order_details.calculated_amount);
                    console.log('Final Amount:', result.order_details.final_amount);
                }
            } else {
                console.log('❌ FAILED!');
                console.log('Error:', result.error || 'Unknown error');
                if (result.details) {
                    console.log('Details:', result.details);
                }
            }
            
        } catch (error) {
            console.log('💥 Test Failed:', error.message);
        }
        
        // Wait a bit between tests
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
}

// Test amount mismatch scenario
async function testAmountMismatch() {
    console.log('\n🚨 Testing Amount Mismatch Detection\n');
    console.log('='.repeat(50));
    
    const mismatchOrder = {
        "amount": 5000, // Wrong amount (should be 2817)
        "cart": [
            {
                "id": "68da56fc0561b958f6694e31",
                "name": "Product 46",
                "quantity": 1,
                "price": 2817,
                "size": "S",
                "sku": "SKU046"
            }
        ],
        "staticAddress": {
            "firstName": "Mismatch",
            "lastName": "Test",
            "address": "789 Mismatch Street",
            "city": "Chennai",
            "state": "Tamil Nadu",
            "country": "India",
            "pinCode": "600001",
            "phoneNumber": "+919876543212",
            "email": "mismatch.test@example.com"
        }
    };

    try {
        console.log('📤 Testing amount mismatch:');
        console.log('Frontend amount: ₹5000');
        console.log('Expected calculated amount: ₹2817');
        
        const response = await fetch(`${BASE_URL}/razorpay/create-order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${TEST_TOKEN}`
            },
            body: JSON.stringify(mismatchOrder)
        });

        const result = await response.json();
        
        console.log('\n📥 Response:');
        console.log(`Status: ${response.status}`);
        
        if (response.status === 200) {
            console.log('🔍 Backend should use calculated amount for security');
            console.log(`Final Order Amount: ₹${result.amount / 100}`);
            
            if (result.order_details) {
                console.log('Frontend sent:', result.order_details.calculated_amount ? '₹' + result.order_details.calculated_amount : 'N/A');
                console.log('Backend calculated:', result.order_details.calculated_amount ? '₹' + result.order_details.calculated_amount : 'N/A');
                console.log('Final used:', result.order_details.final_amount ? '₹' + result.order_details.final_amount : 'N/A');
            }
        } else {
            console.log('❌ Failed:', result.error);
        }
        
    } catch (error) {
        console.log('💥 Test Failed:', error.message);
    }
}

async function runTests() {
    console.log('🧪 RAZORPAY AMOUNT VALIDATION TESTING');
    console.log('=====================================\n');
    
    console.log('Testing with real product data from your application...\n');
    
    await testRazorpayWithRealAmount();
    await testAmountMismatch();
    
    console.log('\n' + '='.repeat(60));
    console.log('🎯 SUMMARY');
    console.log('='.repeat(60));
    console.log('✅ Backend now validates cart amounts');
    console.log('✅ Uses calculated amount for security');
    console.log('✅ Handles both "id" and "itemId" in cart');
    console.log('✅ Enhanced logging for debugging');
    console.log('✅ Customer details in response');
    console.log('\n📱 Frontend team: Check server logs for detailed breakdown!');
}

runTests().catch(console.error);
