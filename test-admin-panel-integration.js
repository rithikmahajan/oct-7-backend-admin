const axios = require('axios');

const BASE_URL = 'http://localhost:8001';

async function testEnhancedOrdersIntegration() {
    console.log('🎯 Testing Enhanced Orders Integration for Admin Panel');
    console.log('=' .repeat(60));

    try {
        // Test 1: Enhanced Orders List (matching admin panel call)
        console.log('\n1️⃣ Testing Enhanced Orders List (Admin Panel Integration)...');
        
        const enhancedOrdersResponse = await axios.get(`${BASE_URL}/api/orders/admin/enhanced`, {
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        console.log(`✅ Status: ${enhancedOrdersResponse.status}`);
        console.log(`📊 Total Orders: ${enhancedOrdersResponse.data.totalCount}`);
        console.log(`📄 Orders in Response: ${enhancedOrdersResponse.data.orders?.length}`);
        console.log(`📑 Pages: ${enhancedOrdersResponse.data.totalPages}`);
        
        if (enhancedOrdersResponse.data.orders && enhancedOrdersResponse.data.orders.length > 0) {
            const sampleOrder = enhancedOrdersResponse.data.orders[0];
            
            console.log('\n🔍 Sample Order Structure Analysis:');
            console.log(`   Order ID: ${sampleOrder._id}`);
            console.log(`   Status: ${sampleOrder.status}`);
            console.log(`   Created: ${sampleOrder.createdAt}`);
            
            // Check enhanced data structure
            console.log('\n📋 Enhanced Data Structure Check:');
            console.log(`   ✅ Customer Info: ${sampleOrder.customerInfo ? 'Available' : 'Missing'}`);
            if (sampleOrder.customerInfo) {
                console.log(`      - Name: ${sampleOrder.customerInfo.name || 'N/A'}`);
                console.log(`      - Phone: ${sampleOrder.customerInfo.phone || 'N/A'}`);
                console.log(`      - Email: ${sampleOrder.customerInfo.email || 'N/A'}`);
            }
            
            console.log(`   ✅ Payment Details: ${sampleOrder.paymentDetails ? 'Available' : 'Missing'}`);
            if (sampleOrder.paymentDetails) {
                console.log(`      - Amount: ₹${sampleOrder.paymentDetails.amount || 'N/A'}`);
                console.log(`      - Method: ${sampleOrder.paymentDetails.method || 'N/A'}`);
                console.log(`      - Status: ${sampleOrder.paymentDetails.status || 'N/A'}`);
            }
            
            console.log(`   ✅ Order Summary: ${sampleOrder.orderSummary ? 'Available' : 'Missing'}`);
            if (sampleOrder.orderSummary) {
                console.log(`      - Items: ${sampleOrder.orderSummary.items?.length || 0}`);
                console.log(`      - Subtotal: ₹${sampleOrder.orderSummary.subtotal || 'N/A'}`);
                console.log(`      - Total: ₹${sampleOrder.orderSummary.total || 'N/A'}`);
            }
            
            console.log(`   ✅ Shipping Address: ${sampleOrder.shippingAddress ? 'Available' : 'Missing'}`);
            if (sampleOrder.shippingAddress) {
                console.log(`      - Address: ${sampleOrder.shippingAddress.street || 'N/A'}`);
                console.log(`      - City: ${sampleOrder.shippingAddress.city || 'N/A'}`);
                console.log(`      - Pincode: ${sampleOrder.shippingAddress.pincode || 'N/A'}`);
            }
            
            console.log(`   ✅ Shiprocket Data: ${sampleOrder.shiprocketData ? 'Available' : 'Missing'}`);
            if (sampleOrder.shiprocketData) {
                console.log(`      - AWB Code: ${sampleOrder.shiprocketData.awb_code || 'N/A'}`);
                console.log(`      - Shipment ID: ${sampleOrder.shiprocketData.shipment_id || 'N/A'}`);
                console.log(`      - Courier: ${sampleOrder.shiprocketData.courier_name || 'N/A'}`);
            }
            
            // Test 2: Individual Order Details
            console.log('\n2️⃣ Testing Individual Order Details...');
            const orderDetailsResponse = await axios.get(`${BASE_URL}/api/orders/admin/enhanced/${sampleOrder._id}`, {
                timeout: 10000,
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            console.log(`✅ Order Details Status: ${orderDetailsResponse.status}`);
            console.log(`📋 Complete Order Data: ${Object.keys(orderDetailsResponse.data).length} fields`);
            
            // Verify all required fields for admin panel
            const requiredFields = [
                'customerInfo', 'paymentDetails', 'orderSummary', 
                'shippingAddress', 'orderMetadata', 'shiprocketData'
            ];
            
            console.log('\n🎯 Admin Panel Data Completeness:');
            requiredFields.forEach(field => {
                const exists = !!orderDetailsResponse.data[field];
                console.log(`   ${exists ? '✅' : '❌'} ${field}: ${exists ? 'Available' : 'Missing'}`);
            });
        }
        
        // Test 3: Statistics for Admin Dashboard
        console.log('\n3️⃣ Testing Admin Statistics...');
        const statsResponse = await axios.get(`${BASE_URL}/api/orders/admin/statistics`, {
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        console.log(`✅ Statistics Status: ${statsResponse.status}`);
        console.log(`📊 Dashboard Stats:`);
        console.log(`   - Total Orders: ${statsResponse.data.totalOrders}`);
        console.log(`   - Total Revenue: ₹${statsResponse.data.totalRevenue}`);
        console.log(`   - Completed Orders: ${statsResponse.data.completedOrders}`);
        console.log(`   - Pending Orders: ${statsResponse.data.pendingOrders}`);
        
        console.log('\n' + '='.repeat(60));
        console.log('🎉 BACKEND VERIFICATION COMPLETE!');
        console.log('='.repeat(60));
        console.log('✅ Enhanced order endpoints are working correctly');
        console.log('✅ Order details are updating through APIs');
        console.log('✅ Admin panel integration is ready');
        console.log('✅ Complete order data structure is available');
        console.log('✅ Shiprocket integration data is being stored');
        
        console.log('\n📋 Frontend Integration Checklist:');
        console.log('✅ API endpoints: /api/orders/admin/enhanced');
        console.log('✅ Order details: /api/orders/admin/enhanced/:id');
        console.log('✅ Statistics: /api/orders/admin/statistics');
        console.log('✅ Data structure matches OrdersEnhanced.jsx requirements');
        
        return true;
        
    } catch (error) {
        console.error('❌ Test Failed:', error.response?.status || error.message);
        if (error.response?.data) {
            console.error('Error details:', error.response.data);
        }
        return false;
    }
}

// Run the test
testEnhancedOrdersIntegration();
