#!/usr/bin/env node
/**
 * Test Address Creation API with Email and Field Mapping
 * Tests both addressLine1/pincode format and standard format
 */

const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:8001/api';
const TEST_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OGRhZTNmZDQ3MDU0ZmU3NWM2NTE0OTMiLCJlbWFpbCI6IiIsImlhdCI6MTc1OTU4ODM3MywiZXhwIjoxNzU5NTkxOTczfQ.4NEf0G7zkKY-G1GcRRjEBnGNot8bYkyjjeAGyFbDTNw';

async function testAddressCreation() {
    console.log('🔧 Testing Address Creation API - Final Test\n');

    // Test 1: Address creation with addressLine1/pincode format (frontend format)
    const testAddress1 = {
        firstName: 'Test',
        lastName: 'User',
        phoneNumber: '9876543210',
        email: 'test@example.com',
        addressLine1: '123 Main Street',
        addressLine2: 'Apartment 4B',
        city: 'Delhi',
        state: 'Delhi',
        pincode: '110001',
        landmark: 'Near Metro Station',
        country: 'India',
        type: 'home'
    };

    try {
        console.log('📍 Test 1: Address creation with addressLine1/pincode format');
        const response1 = await fetch(`${BASE_URL}/address/createAddress`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${TEST_TOKEN}`
            },
            body: JSON.stringify(testAddress1)
        });

        const result1 = await response1.json();
        console.log('Status:', response1.status);
        console.log('Response:', JSON.stringify(result1, null, 2));

        if (response1.status === 200) {
            console.log('✅ Test 1 PASSED: Address created successfully with addressLine1/pincode format\n');
        } else {
            console.log('❌ Test 1 FAILED:', result1.message, '\n');
        }

    } catch (error) {
        console.log('❌ Test 1 ERROR:', error.message, '\n');
    }

    // Test 2: Address creation without country (should default to India)
    const testAddress2 = {
        firstName: 'Test2',
        lastName: 'User2',
        phoneNumber: '9876543211',
        email: 'test2@example.com',
        addressLine1: '456 Second Street',
        city: 'Mumbai',
        state: 'Maharashtra', 
        pincode: '400001',
        type: 'work'
    };

    try {
        console.log('📍 Test 2: Address creation without country (should default to India)');
        const response2 = await fetch(`${BASE_URL}/address/createAddress`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${TEST_TOKEN}`
            },
            body: JSON.stringify(testAddress2)
        });

        const result2 = await response2.json();
        console.log('Status:', response2.status);
        console.log('Response:', JSON.stringify(result2, null, 2));

        if (response2.status === 200) {
            console.log('✅ Test 2 PASSED: Address created successfully with default country\n');
        } else {
            console.log('❌ Test 2 FAILED:', result2.message, '\n');
        }

    } catch (error) {
        console.log('❌ Test 2 ERROR:', error.message, '\n');
    }

    // Test 3: Razorpay Order Creation Test
    console.log('💳 Test 3: Razorpay Order Creation');
    const orderData = {
        amount: 1000,
        cart: [
            {
                itemId: '68da56fc0561b958f6694e31',
                sku: 'SKU046',
                size: 'M',
                quantity: 1,
                unitPrice: 1000
            }
        ],
        address: {
            firstName: 'Test',
            lastName: 'User',
            address: '123 Test Street',
            city: 'Delhi',
            state: 'Delhi',
            country: 'India',
            pinCode: '110001',
            phoneNumber: '+919876543210',
            email: 'test@example.com'
        }
    };

    try {
        const response3 = await fetch(`${BASE_URL}/razorpay/create-order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${TEST_TOKEN}`
            },
            body: JSON.stringify(orderData)
        });

        const result3 = await response3.json();
        console.log('Status:', response3.status);
        console.log('Response:', JSON.stringify(result3, null, 2));

        if (response3.status === 200) {
            console.log('✅ Test 3 PASSED: Razorpay order created successfully\n');
        } else {
            console.log('❌ Test 3 FAILED:', result3.message, '\n');
        }

    } catch (error) {
        console.log('❌ Test 3 ERROR:', error.message, '\n');
    }
}

// Run the tests
testAddressCreation().catch(console.error);
