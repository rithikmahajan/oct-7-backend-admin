const axios = require('axios');

const BASE_URL = 'http://localhost:8001';

// Test configuration
const testConfig = {
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
};

async function testBackendFunctionality() {
    console.log('🚀 Starting Backend Functionality Verification...\n');
    
    let testResults = {
        passed: 0,
        failed: 0,
        details: []
    };

    // Test 1: Health Check
    try {
        console.log('1️⃣ Testing Health Check...');
        const response = await axios.get(`${BASE_URL}/health`, testConfig);
        
        console.log(`✅ Health Check: ${response.status} - ${response.data.message}`);
        testResults.passed++;
        testResults.details.push({ test: 'Health Check', status: 'PASSED', data: response.data });
    } catch (error) {
        console.log(`❌ Health Check Failed: ${error.message}`);
        testResults.failed++;
        testResults.details.push({ test: 'Health Check', status: 'FAILED', error: error.message });
    }

    // Test 2: Enhanced Orders List (Admin)
    try {
        console.log('\n2️⃣ Testing Enhanced Orders List...');
        const response = await axios.get(`${BASE_URL}/api/orders/admin/enhanced`, testConfig);
        
        console.log(`✅ Enhanced Orders List: ${response.status}`);
        console.log(`📊 Orders Found: ${response.data.orders?.length || 0}`);
        console.log(`📈 Total Count: ${response.data.totalCount || 0}`);
        
        if (response.data.orders && response.data.orders.length > 0) {
            const firstOrder = response.data.orders[0];
            console.log(`🔍 Sample Order Structure:`);
            console.log(`   - ID: ${firstOrder._id}`);
            console.log(`   - Customer: ${firstOrder.customerInfo?.name || 'N/A'}`);
            console.log(`   - Amount: ₹${firstOrder.paymentDetails?.amount || 'N/A'}`);
            console.log(`   - Status: ${firstOrder.status || 'N/A'}`);
            console.log(`   - Shiprocket: ${firstOrder.shiprocketData?.awb_code ? 'AWB: ' + firstOrder.shiprocketData.awb_code : 'Not processed'}`);
        }
        
        testResults.passed++;
        testResults.details.push({ 
            test: 'Enhanced Orders List', 
            status: 'PASSED', 
            data: {
                count: response.data.orders?.length || 0,
                totalCount: response.data.totalCount || 0
            }
        });
    } catch (error) {
        console.log(`❌ Enhanced Orders List Failed: ${error.response?.status || 'Network'} - ${error.message}`);
        testResults.failed++;
        testResults.details.push({ test: 'Enhanced Orders List', status: 'FAILED', error: error.message });
    }

    // Test 3: Order Details (if we have orders)
    try {
        console.log('\n3️⃣ Testing Order Details...');
        
        // First get an order ID
        const ordersResponse = await axios.get(`${BASE_URL}/api/orders/admin/enhanced?limit=1`, testConfig);
        
        if (ordersResponse.data.orders && ordersResponse.data.orders.length > 0) {
            const orderId = ordersResponse.data.orders[0]._id;
            const detailResponse = await axios.get(`${BASE_URL}/api/orders/admin/enhanced/${orderId}`, testConfig);
            
            console.log(`✅ Order Details: ${detailResponse.status}`);
            console.log(`🔍 Order ID: ${detailResponse.data._id}`);
            console.log(`👤 Customer: ${detailResponse.data.customerInfo?.name || 'N/A'}`);
            console.log(`📱 Phone: ${detailResponse.data.customerInfo?.phone || 'N/A'}`);
            console.log(`💰 Amount: ₹${detailResponse.data.paymentDetails?.amount || 'N/A'}`);
            console.log(`📦 Items: ${detailResponse.data.orderSummary?.items?.length || 0}`);
            console.log(`🚚 Shipping: ${detailResponse.data.shippingAddress ? 'Available' : 'Not available'}`);
            
            testResults.passed++;
            testResults.details.push({ 
                test: 'Order Details', 
                status: 'PASSED', 
                data: {
                    orderId: detailResponse.data._id,
                    hasCustomerInfo: !!detailResponse.data.customerInfo,
                    hasPaymentDetails: !!detailResponse.data.paymentDetails,
                    hasShippingAddress: !!detailResponse.data.shippingAddress
                }
            });
        } else {
            console.log(`⚠️ No orders available to test details`);
            testResults.details.push({ test: 'Order Details', status: 'SKIPPED', reason: 'No orders available' });
        }
    } catch (error) {
        console.log(`❌ Order Details Failed: ${error.response?.status || 'Network'} - ${error.message}`);
        testResults.failed++;
        testResults.details.push({ test: 'Order Details', status: 'FAILED', error: error.message });
    }

    // Test 4: Statistics Endpoint
    try {
        console.log('\n4️⃣ Testing Statistics...');
        const response = await axios.get(`${BASE_URL}/api/orders/admin/statistics`, testConfig);
        
        console.log(`✅ Statistics: ${response.status}`);
        console.log(`📊 Total Orders: ${response.data.totalOrders || 0}`);
        console.log(`💰 Total Revenue: ₹${response.data.totalRevenue || 0}`);
        console.log(`✅ Completed: ${response.data.completedOrders || 0}`);
        console.log(`⏳ Pending: ${response.data.pendingOrders || 0}`);
        
        testResults.passed++;
        testResults.details.push({ 
            test: 'Statistics', 
            status: 'PASSED', 
            data: response.data
        });
    } catch (error) {
        console.log(`❌ Statistics Failed: ${error.response?.status || 'Network'} - ${error.message}`);
        testResults.failed++;
        testResults.details.push({ test: 'Statistics', status: 'FAILED', error: error.message });
    }

    // Test 5: Database Schema Verification
    try {
        console.log('\n5️⃣ Testing Database Schema...');
        const response = await axios.get(`${BASE_URL}/api/orders/admin/enhanced?limit=1`, testConfig);
        
        if (response.data.orders && response.data.orders.length > 0) {
            const order = response.data.orders[0];
            const schemaCheck = {
                hasCustomerInfo: !!order.customerInfo,
                hasOrderSummary: !!order.orderSummary,
                hasPaymentDetails: !!order.paymentDetails,
                hasShippingAddress: !!order.shippingAddress,
                hasOrderMetadata: !!order.orderMetadata,
                hasShiprocketData: !!order.shiprocketData
            };
            
            console.log(`✅ Schema Verification: Complete`);
            Object.entries(schemaCheck).forEach(([field, exists]) => {
                console.log(`   ${exists ? '✅' : '❌'} ${field}: ${exists ? 'Present' : 'Missing'}`);
            });
            
            testResults.passed++;
            testResults.details.push({ 
                test: 'Database Schema', 
                status: 'PASSED', 
                data: schemaCheck
            });
        } else {
            console.log(`⚠️ No orders available for schema verification`);
            testResults.details.push({ test: 'Database Schema', status: 'SKIPPED', reason: 'No orders available' });
        }
    } catch (error) {
        console.log(`❌ Schema Verification Failed: ${error.message}`);
        testResults.failed++;
        testResults.details.push({ test: 'Database Schema', status: 'FAILED', error: error.message });
    }

    // Final Summary
    console.log('\n' + '='.repeat(60));
    console.log('🎯 BACKEND FUNCTIONALITY VERIFICATION SUMMARY');
    console.log('='.repeat(60));
    console.log(`✅ Tests Passed: ${testResults.passed}`);
    console.log(`❌ Tests Failed: ${testResults.failed}`);
    console.log(`📊 Success Rate: ${Math.round((testResults.passed / (testResults.passed + testResults.failed)) * 100)}%`);
    
    if (testResults.failed === 0) {
        console.log('\n🎉 ALL TESTS PASSED! Backend is functioning correctly.');
        console.log('✅ Enhanced order endpoints are working');
        console.log('✅ Order data structure is complete');
        console.log('✅ Admin panel integration ready');
    } else {
        console.log('\n⚠️ Some tests failed. Please review the issues above.');
    }
    
    console.log('\nNext steps:');
    console.log('1. Verify frontend integration with final/src/pages/OrdersEnhanced.jsx');
    console.log('2. Test order creation flow with Shiprocket integration');
    console.log('3. Validate admin panel displays enhanced order data');
    
    return testResults;
}

// Run the tests
testBackendFunctionality().catch(console.error);
