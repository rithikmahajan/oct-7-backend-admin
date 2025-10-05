const jwt = require('jsonwebtoken');

// Test configuration
const config = {
  baseUrl: 'http://localhost:8001/api',
  userId: '68dae3fd47054fe75c651493',
  secret: 'jeN4zIPRB0AWOkx98JQFnIFefuLcjqwk'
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

// Test Order Creation and Payment Verification Flow
async function testOrderAndPaymentFlow() {
  console.log('🧪 Testing Order Creation and Payment Verification Flow');
  console.log('======================================================');
  
  try {
    // Step 1: Create a Razorpay order
    console.log('\n📋 Step 1: Create Razorpay Order');
    const orderData = {
      amount: 1, // ₹1 test order
      cart: [
        {
          id: "68da56fc0561b958f6694e35", // Using a known item ID from previous tests
          name: "Test Product",
          quantity: 1,
          price: 1,
          size: "SMALL",
          sku: "PRODUCT48-SMALL-1759589167579-0"
        }
      ],
      staticAddress: {
        firstName: "Test",
        lastName: "User",
        address: "123 Test Street",
        city: "Mumbai",
        state: "Maharashtra",
        country: "India",
        pinCode: "400001",
        phoneNumber: "+919876543210",
        email: "test@example.com"
      }
    };

    const createOrderResponse = await makeRequest('/razorpay/create-order', 'POST', orderData);
    
    if (createOrderResponse.status !== 200) {
      console.log('❌ Order creation failed - cannot proceed with payment verification test');
      return;
    }

    const razorpayOrderId = createOrderResponse.data.id;
    const databaseOrderId = createOrderResponse.data.database_order_id;
    
    console.log(`✅ Order created successfully!`);
    console.log(`🆔 Razorpay Order ID: ${razorpayOrderId}`);
    console.log(`🗄️ Database Order ID: ${databaseOrderId}`);
    console.log(`💰 Order Amount: ₹${createOrderResponse.data.amount}`);

    // Step 2: Simulate payment verification (we'll create mock payment data)
    console.log('\n📋 Step 2: Simulate Payment Verification');
    
    // NOTE: In a real scenario, these would come from Razorpay after successful payment
    const mockPaymentData = {
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: "pay_test_mock_payment_id", // Mock payment ID
      razorpay_signature: "mock_signature_for_testing" // Mock signature (will fail verification)
    };

    console.log('⚠️ Note: This will fail signature verification but we can see the order amount debugging');
    
    const verifyPaymentResponse = await makeRequest('/razorpay/verify-payment', 'POST', mockPaymentData);
    
    console.log(`📊 Payment verification response status: ${verifyPaymentResponse.status}`);
    
    if (verifyPaymentResponse.status === 400 && verifyPaymentResponse.data.message.includes('signature')) {
      console.log('✅ Expected signature verification failure - that\'s normal for mock data');
      console.log('🔍 Check server logs for ORDER AMOUNT DEBUG information');
    }

    // Step 3: Check the actual order in database by fetching order details
    console.log('\n📋 Step 3: Fetch Order Details to Verify Amounts');
    
    const orderDetailsResponse = await makeRequest(`/orders/${databaseOrderId}`);
    
    if (orderDetailsResponse.status === 200) {
      const order = orderDetailsResponse.data.data;
      console.log('📦 Order Details from Database:');
      console.log(`   - Order ID: ${order._id}`);
      console.log(`   - Razorpay Order ID: ${order.razorpay_order_id}`);
      console.log(`   - Total Price: ₹${order.total_price || 'MISSING'}`);
      console.log(`   - Payment Status: ${order.payment_status}`);
      console.log(`   - Items Count: ${order.item_quantities?.length || 0}`);
      
      if (order.item_quantities && order.item_quantities.length > 0) {
        console.log('   - Item Quantities:');
        order.item_quantities.forEach((item, index) => {
          console.log(`     ${index + 1}. Item ID: ${item.item_id}, Qty: ${item.quantity}, Price: ₹${item.price || 'MISSING'}, SKU: ${item.sku}`);
        });
      }
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Test Item Price Validation
async function testItemPriceValidation() {
  console.log('\n🔍 Testing Item Price Validation');
  console.log('=================================');
  
  try {
    // Check what prices are stored for the test item
    console.log('📋 Checking item details for known item...');
    
    // We'll make a request to get item details (if such endpoint exists)
    // For now, let's just test with a simple order creation to see the debug logs
    
    const itemTestData = {
      amount: 1,
      cart: [
        {
          id: "68da56fc0561b958f6694e35",
          name: "Test Product",
          quantity: 1,
          price: 999, // Frontend sending ₹999 but backend might have different price
          size: "SMALL",
          sku: "PRODUCT48-SMALL-1759589167579-0"
        }
      ],
      staticAddress: {
        firstName: "Price",
        lastName: "Test",
        address: "123 Price Test Street",
        city: "Mumbai",
        state: "Maharashtra", 
        country: "India",
        pinCode: "400001",
        phoneNumber: "+919876543210",
        email: "pricetest@example.com"
      }
    };

    console.log('🔍 Testing with frontend price ₹999 vs backend calculated amount ₹1');
    const response = await makeRequest('/razorpay/create-order', 'POST', itemTestData);
    
    if (response.data && response.data.order_details) {
      console.log('💰 Price comparison:');
      console.log(`   - Frontend sent: ₹${itemTestData.amount}`);
      console.log(`   - Backend calculated: ₹${response.data.order_details.calculated_amount}`);
      console.log(`   - Final amount used: ₹${response.data.order_details.final_amount}`);
    }
    
  } catch (error) {
    console.error('❌ Item price validation test failed:', error);
  }
}

// Run all tests
async function runAllTests() {
  console.log('🚀 Order Confirmation Amount Issue - Debug Testing');
  console.log('=================================================');
  console.log(`📍 Base URL: ${config.baseUrl}`);
  console.log(`👤 Test User ID: ${config.userId}`);
  console.log('\n🎯 This test will help identify where amounts become 0 in the payment flow');
  
  await testOrderAndPaymentFlow();
  await testItemPriceValidation();
  
  console.log('\n✅ Tests completed!');
  console.log('\n📝 Next Steps:');
  console.log('1. Check server console logs for "ORDER AMOUNT DEBUG" messages');
  console.log('2. Look for "PAYMENT VERIFICATION RESPONSE DEBUG" in logs');
  console.log('3. Verify if item prices are 0 in database or only in response');
  console.log('4. Check if frontend is sending correct amounts in create-order request');
}

// Run the tests
runAllTests().catch(console.error);
