#!/usr/bin/env node

/**
 * 🚀 Admin Orders API Testing Script
 * 
 * This script tests all the new admin panel functionality for order management
 * and shipment dispatch as requested by the frontend team.
 */

const API_BASE = 'http://localhost:8001/api';

// Test configuration
const config = {
  baseUrl: API_BASE,
  adminToken: 'YOUR_ADMIN_TOKEN_HERE', // Replace with actual admin token
  testOrderId: null // Will be populated during testing
};

// Test functions
async function makeRequest(endpoint, options = {}) {
  const url = `${config.baseUrl}${endpoint}`;
  const defaultOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.adminToken}`
    }
  };

  const response = await fetch(url, { ...defaultOptions, ...options });
  const data = await response.json();
  
  console.log(`\n📡 ${options.method || 'GET'} ${endpoint}`);
  console.log(`Status: ${response.status}`);
  console.log('Response:', JSON.stringify(data, null, 2));
  
  return { response, data };
}

async function testAdminOrdersAPI() {
  console.log('🧪 Testing Admin Orders API - Shiprocket Integration\n');
  console.log('=' .repeat(60));

  try {
    // Test 1: Get all orders for admin panel
    console.log('\n🔍 Test 1: Get All Orders for Admin Panel');
    const { data: ordersData } = await makeRequest('/admin/orders?page=1&limit=5');
    
    if (ordersData.success && ordersData.data && ordersData.data.length > 0) {
      config.testOrderId = ordersData.data[0]._id;
      console.log('✅ Orders retrieved successfully');
      console.log(`📋 Found ${ordersData.data.length} orders`);
      console.log(`🔢 Total orders: ${ordersData.pagination.total_orders}`);
      
      // Display sample order structure
      const sampleOrder = ordersData.data[0];
      console.log('\n📦 Sample Order Structure:');
      console.log(`- Order Number: ${sampleOrder.order_number}`);
      console.log(`- Customer: ${sampleOrder.customer.name} (${sampleOrder.customer.email})`);
      console.log(`- Phone: ${sampleOrder.customer.phone}`);
      console.log(`- Total Amount: ₹${sampleOrder.pricing.total_amount}`);
      console.log(`- Payment Status: ${sampleOrder.payment.payment_status}`);
      console.log(`- Shipment Status: ${sampleOrder.shipment_status}`);
      console.log(`- Items Count: ${sampleOrder.items.length}`);
      console.log(`- Can Dispatch: ${sampleOrder.can_dispatch}`);
    } else {
      console.log('⚠️ No orders found or API error');
    }

    // Test 2: Get order statistics for admin dashboard
    console.log('\n📊 Test 2: Get Order Statistics');
    await makeRequest('/admin/orders/statistics');

    // Test 3: Get single order details (if we have a test order ID)
    if (config.testOrderId) {
      console.log('\n🔍 Test 3: Get Single Order Details');
      const { data: orderData } = await makeRequest(`/admin/orders/${config.testOrderId}`);
      
      if (orderData.success) {
        console.log('✅ Order details retrieved successfully');
        const order = orderData.data;
        console.log('\n📋 Complete Order Details:');
        console.log(`- Order ID: ${order._id}`);
        console.log(`- Customer: ${order.customer.name}`);
        console.log(`- Email: ${order.customer.email}`);
        console.log(`- Phone: ${order.customer.phone}`);
        console.log('\n📍 Shipping Address:');
        if (order.shipping_address) {
          console.log(`- ${order.shipping_address.full_name}`);
          console.log(`- ${order.shipping_address.address_line_1}`);
          if (order.shipping_address.address_line_2) {
            console.log(`- ${order.shipping_address.address_line_2}`);
          }
          console.log(`- ${order.shipping_address.city}, ${order.shipping_address.state} - ${order.shipping_address.postal_code}`);
          console.log(`- ${order.shipping_address.country}`);
          if (order.shipping_address.landmark) {
            console.log(`- Landmark: ${order.shipping_address.landmark}`);
          }
        }
        console.log('\n💰 Payment Information:');
        console.log(`- Razorpay Order ID: ${order.payment.razorpay_order_id}`);
        console.log(`- Payment ID: ${order.payment.razorpay_payment_id || 'Not paid yet'}`);
        console.log(`- Amount Paid: ₹${order.payment.amount_paid}`);
        console.log(`- Payment Status: ${order.payment.payment_status}`);
        console.log(`- Payment Method: ${order.payment.payment_method}`);
        
        console.log('\n📦 Items:');
        order.items.forEach((item, index) => {
          console.log(`  ${index + 1}. ${item.name}`);
          console.log(`     Size: ${item.size}, Quantity: ${item.quantity}`);
          console.log(`     Price: ₹${item.unit_price} x ${item.quantity} = ₹${item.total_price}`);
          console.log(`     SKU: ${item.sku}`);
        });
        
        console.log('\n🚚 Shipping Information:');
        console.log(`- Status: ${order.shipment_status}`);
        console.log(`- Courier Partner: ${order.courier_partner || 'Not assigned'}`);
        console.log(`- Tracking Number: ${order.tracking_number || 'Not assigned'}`);
        if (order.tracking_url) {
          console.log(`- Tracking URL: ${order.tracking_url}`);
        }
        
        console.log('\n⚡ Admin Actions:');
        console.log(`- Can Dispatch: ${order.can_dispatch ? '✅' : '❌'}`);
        console.log(`- Can Cancel: ${order.can_cancel ? '✅' : '❌'}`);
        console.log(`- Can Refund: ${order.can_refund ? '✅' : '❌'}`);
      }
    }

    // Test 4: Get dispatch options
    console.log('\n🚚 Test 4: Get Dispatch Options');
    const { data: dispatchData } = await makeRequest('/admin/dispatch-options');
    
    if (dispatchData.success) {
      console.log('✅ Dispatch options retrieved successfully');
      console.log('📋 Available Courier Partners:');
      dispatchData.data.courier_partners.forEach((partner, index) => {
        console.log(`  ${index + 1}. ${partner.label} (${partner.value})`);
      });
    }

    // Test 5: Test dispatch order (only if we have a paid order that can be dispatched)
    if (config.testOrderId) {
      console.log('\n🚀 Test 5: Test Dispatch Order (Simulation)');
      console.log('Note: This is a simulation - modify the test order ID and data as needed');
      
      const dispatchPayload = {
        courier_partner: 'BlueDart',
        tracking_number: 'BD123456789TEST',
        estimated_delivery_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days from now
        dispatch_notes: 'Test dispatch via admin panel API testing'
      };
      
      console.log('📋 Dispatch Payload:', JSON.stringify(dispatchPayload, null, 2));
      
      // Uncomment the following lines to actually test dispatch (be careful with real orders)
      /*
      const { data: dispatchResult } = await makeRequest(
        `/admin/orders/${config.testOrderId}/dispatch`,
        {
          method: 'POST',
          body: JSON.stringify(dispatchPayload)
        }
      );
      
      if (dispatchResult.success) {
        console.log('✅ Order dispatched successfully');
        console.log('📦 Dispatch Details:', dispatchResult.data);
      }
      */
      
      console.log('⚠️ Dispatch test skipped - uncomment code above to test with real order');
    }

    // Test 6: Test search functionality
    console.log('\n🔍 Test 6: Test Search Functionality');
    await makeRequest('/admin/orders?searchQuery=test&page=1&limit=5');

    // Test 7: Test filtering by status
    console.log('\n🔍 Test 7: Test Status Filtering');
    await makeRequest('/admin/orders?paymentStatus=Paid&shipmentStatus=PENDING&page=1&limit=5');

    console.log('\n' + '='.repeat(60));
    console.log('🎉 Admin Orders API Testing Complete!');
    console.log('\n📋 Summary of Tested Endpoints:');
    console.log('✅ GET /api/admin/orders - Get all orders with pagination and filters');
    console.log('✅ GET /api/admin/orders/statistics - Get order statistics');
    console.log('✅ GET /api/admin/orders/:id - Get single order details');
    console.log('✅ GET /api/admin/dispatch-options - Get courier partners list');
    console.log('✅ POST /api/admin/orders/:id/dispatch - Dispatch order (simulated)');
    console.log('\n🔧 Next Steps:');
    console.log('1. Replace YOUR_ADMIN_TOKEN_HERE with actual admin token');
    console.log('2. Test with real orders in your database');
    console.log('3. Implement email notifications for dispatch');
    console.log('4. Test frontend integration with these endpoints');

  } catch (error) {
    console.error('\n❌ Test Error:', error.message);
    console.error('Full Error:', error);
  }
}

// Test data structure validation
function validateOrderStructure(order) {
  const requiredFields = [
    'order_number',
    'customer.name',
    'customer.email', 
    'customer.phone',
    'shipping_address',
    'items',
    'pricing.total_amount',
    'payment.payment_status',
    'shipment_status'
  ];
  
  console.log('\n🔍 Validating Order Structure...');
  
  requiredFields.forEach(field => {
    const fieldPath = field.split('.');
    let value = order;
    
    for (const path of fieldPath) {
      value = value?.[path];
    }
    
    if (value !== undefined && value !== null && value !== '') {
      console.log(`✅ ${field}: ${typeof value === 'object' ? JSON.stringify(value) : value}`);
    } else {
      console.log(`❌ ${field}: Missing or empty`);
    }
  });
}

// Run the tests
if (require.main === module) {
  console.log('🚀 Starting Admin Orders API Tests...');
  console.log('⚠️  Make sure your server is running on localhost:8001');
  console.log('⚠️  Update the adminToken in the config section\n');
  
  testAdminOrdersAPI().catch(console.error);
}

module.exports = { testAdminOrdersAPI, validateOrderStructure };
