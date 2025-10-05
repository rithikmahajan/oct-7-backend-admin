const jwt = require('jsonwebtoken');

// Test configuration
const config = {
  baseUrl: 'http://localhost:8001/api',
  // Use the test user ID from the previous working test
  userId: '68dae3fd47054fe75c651493',
  secret: 'jeN4zIPRB0AWOkx98JQFnIFefuLcjqwk',
  // Test order ID from the error report
  testRazorpayOrderId: 'order_RPXRVcKJw5pFv8'
};

// Generate JWT token for testing
function generateTestToken() {
  return jwt.sign(
    { 
      _id: config.userId, 
      email: 'test@example.com'
    }, 
    config.secret, 
    { expiresIn: '1h' }
  );
}

// Make API request
async function makeRequest(endpoint, method = 'GET', body = null) {
  const token = generateTestToken();
  
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  };
  
  if (body) {
    options.body = JSON.stringify(body);
  }
  
  console.log(`\n🔍 Making ${method} request to: ${config.baseUrl}${endpoint}`);
  console.log(`📋 Headers: Authorization: Bearer ${token.substring(0, 20)}...`);
  
  try {
    const response = await fetch(`${config.baseUrl}${endpoint}`, options);
    const data = await response.json();
    
    console.log(`📊 Response Status: ${response.status}`);
    console.log(`📋 Response Data:`, JSON.stringify(data, null, 2));
    
    return { status: response.status, data };
  } catch (error) {
    console.error(`❌ Error making request:`, error.message);
    return { error: error.message };
  }
}

// Test the fixed order details endpoint
async function testOrderDetailsEndpoint() {
  console.log('🚀 Testing Order Details Endpoint Fix');
  console.log('======================================');
  
  try {
    // Test 1: Get all user orders first to see what orders exist
    console.log('\n📋 Test 1: Get All User Orders (to find valid order IDs)');
    const ordersResponse = await makeRequest('/orders/user');
    
    if (ordersResponse.status === 200 && ordersResponse.data.success) {
      const orders = ordersResponse.data.data || [];
      console.log(`✅ Found ${orders.length} orders for user`);
      
      if (orders.length > 0) {
        const firstOrder = orders[0];
        console.log(`📋 First order details:`);
        console.log(`   - Order ID: ${firstOrder._id}`);
        console.log(`   - Razorpay Order ID: ${firstOrder.razorpay_order_id || 'Not set'}`);
        console.log(`   - Order Status: ${firstOrder.order_status}`);
        console.log(`   - Created: ${firstOrder.created_at}`);
        
        // Test 2: Try to get order details by MongoDB ObjectId
        if (firstOrder._id) {
          console.log('\n📋 Test 2: Get Order Details by MongoDB ObjectId');
          await makeRequest(`/orders/${firstOrder._id}`);
        }
        
        // Test 3: Try to get order details by Razorpay Order ID (if available)
        if (firstOrder.razorpay_order_id) {
          console.log('\n📋 Test 3: Get Order Details by Razorpay Order ID');
          await makeRequest(`/orders/${firstOrder.razorpay_order_id}`);
        }
      } else {
        console.log('⚠️ No orders found for this user - cannot test order details endpoint');
      }
    } else {
      console.log('❌ Failed to fetch user orders');
    }
    
    // Test 4: Try with the specific order ID from the error report
    console.log('\n📋 Test 4: Get Order Details by Reported Razorpay Order ID');
    console.log(`🔍 Testing with order ID: ${config.testRazorpayOrderId}`);
    await makeRequest(`/orders/${config.testRazorpayOrderId}`);
    
    // Test 5: Test with invalid order ID format
    console.log('\n📋 Test 5: Test Invalid Order ID Format');
    await makeRequest('/orders/invalid_order_id_123');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
console.log('🎯 Order Details Endpoint Fix Test');
console.log('==================================');
console.log(`📍 Base URL: ${config.baseUrl}`);
console.log(`👤 Test User ID: ${config.userId}`);
console.log(`🔍 Test Order ID: ${config.testRazorpayOrderId}`);

testOrderDetailsEndpoint().then(() => {
  console.log('\n✅ Test completed!');
}).catch(error => {
  console.error('\n❌ Test failed:', error);
});
