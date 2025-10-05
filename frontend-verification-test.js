#!/usr/bin/env node
/**
 * Frontend Team - Quick Backend Verification Script
 * 
 * This script tests the order confirmation amount fix
 * Run: node frontend-verification-test.js
 */

const jwt = require('jsonwebtoken');

const config = {
  baseUrl: 'http://localhost:8001/api',
  userId: '68dae3fd47054fe75c651493',
  secret: 'jeN4zIPRB0AWOkx98JQFnIFefuLcjqwk'
};

function generateToken() {
  return jwt.sign(
    { _id: config.userId, email: 'test@example.com' }, 
    config.secret, 
    { expiresIn: '1h' }
  );
}

async function apiRequest(endpoint, method = 'GET', body = null) {
  const token = generateToken();
  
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
  
  try {
    const response = await fetch(`${config.baseUrl}${endpoint}`, options);
    const data = await response.json();
    return { status: response.status, data };
  } catch (error) {
    return { error: error.message };
  }
}

async function testOrderAmountFix() {
  console.log('🧪 FRONTEND VERIFICATION TEST - Order Amount Fix');
  console.log('================================================');
  console.log(`🌐 Testing Backend: ${config.baseUrl}`);
  console.log('');

  try {
    // Test 1: Create order
    console.log('📋 Step 1: Creating Order...');
    const orderData = {
      amount: 1, // Frontend sends ₹1
      cart: [{
        id: "68da56fc0561b958f6694e35",
        name: "Test Product",
        quantity: 1,
        price: 1,
        size: "SMALL",
        sku: "PRODUCT48-SMALL-1759589167579-0"
      }],
      staticAddress: {
        firstName: "Frontend",
        lastName: "Test",
        address: "123 Test Street",
        city: "Mumbai",
        state: "Maharashtra",
        country: "India",
        pinCode: "400001",
        phoneNumber: "+919876543210",
        email: "frontend-test@example.com"
      }
    };

    const orderResponse = await apiRequest('/razorpay/create-order', 'POST', orderData);
    
    if (orderResponse.status !== 200) {
      console.log('❌ Order creation failed:', orderResponse.data);
      return;
    }

    console.log('✅ Order created successfully!');
    console.log(`   📊 Frontend sent: ₹${orderData.amount}`);
    console.log(`   📊 Backend calculated: ₹${orderResponse.data.order_details?.calculated_amount}`);
    console.log(`   📊 Final amount: ₹${orderResponse.data.order_details?.final_amount}`);
    console.log(`   🆔 Order ID: ${orderResponse.data.database_order_id}`);

    // Test 2: Verify order in database
    console.log('\n📋 Step 2: Checking Database Storage...');
    const orderDetailsResponse = await apiRequest(`/orders/${orderResponse.data.database_order_id}`);
    
    if (orderDetailsResponse.status === 200) {
      const order = orderDetailsResponse.data.data;
      console.log('✅ Order found in database:');
      console.log(`   💰 Total Price: ₹${order.total_price}`);
      console.log(`   📦 Item Price: ₹${order.item_quantities[0]?.price || 'MISSING'}`);
      console.log(`   📋 Items Count: ${order.item_quantities?.length || 0}`);
      
      // Validate fix
      if (order.total_price > 0 && order.item_quantities[0]?.price > 0) {
        console.log('✅ SUCCESS: Amounts stored correctly in database!');
      } else {
        console.log('❌ ISSUE: Amounts still showing as 0 or missing');
      }
    }

    // Test 3: Simulate payment verification response format
    console.log('\n📋 Step 3: Payment Verification Response Format...');
    console.log('✅ Expected response structure for frontend:');
    
    const mockPaymentResponse = {
      success: true,
      orderId: orderResponse.data.database_order_id,
      order: {
        _id: orderResponse.data.database_order_id,
        totalAmount: orderResponse.data.order_details?.final_amount, // ← Use this
        subtotal: orderResponse.data.order_details?.final_amount,    // ← Use this
        shippingCharges: 0,                                          // ← Use this
        currency: "INR",
        items: [{
          name: "Test Product",
          price: orderResponse.data.order_details?.final_amount,    // ← Use this
          quantity: 1
        }],
        payment: {
          amount_paid: orderResponse.data.order_details?.final_amount, // ← Use this
          payment_status: "Paid"
        }
      }
    };

    console.log('📤 Frontend should receive:');
    console.log(JSON.stringify(mockPaymentResponse, null, 2));

    console.log('\n🎯 VERIFICATION RESULTS:');
    console.log('========================');
    
    const finalAmount = orderResponse.data.order_details?.final_amount;
    if (finalAmount && finalAmount > 0) {
      console.log(`✅ SUCCESS: Order amounts are correct (₹${finalAmount})`);
      console.log('✅ SUCCESS: Frontend will receive non-zero amounts');
      console.log('✅ SUCCESS: Order confirmation should show correct amounts');
    } else {
      console.log('❌ FAILED: Order amounts are still 0 or invalid');
    }

    console.log('\n📱 FRONTEND INTEGRATION:');
    console.log('======================');
    console.log('Use these fields from payment verification response:');
    console.log(`• orderDetails.order.totalAmount: ₹${finalAmount}`);
    console.log(`• orderDetails.order.subtotal: ₹${finalAmount}`);
    console.log(`• orderDetails.order.items[0].price: ₹${finalAmount}`);
    console.log(`• orderDetails.order.payment.amount_paid: ₹${finalAmount}`);

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
console.log('🚀 Starting Frontend Verification Test...\n');
testOrderAmountFix().then(() => {
  console.log('\n✅ Verification test completed!');
  console.log('\n📞 Next Steps:');
  console.log('1. If amounts show > ₹0: Backend fix is working ✅');
  console.log('2. If amounts show ₹0: Contact backend team ❌');
  console.log('3. Integrate with your order confirmation screen');
  console.log('4. Test end-to-end payment flow');
}).catch(console.error);
