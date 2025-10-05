#!/usr/bin/env node

/**
 * 🧪 COMPREHENSIVE ORDER CREATION & SHIPROCKET INTEGRATION TEST
 * 
 * This script tests the complete order lifecycle:
 * 1. Order Creation with comprehensive data structure
 * 2. Payment Verification with enhanced information capture
 * 3. Automatic Shiprocket order creation and AWB generation
 * 4. Admin panel enhanced order retrieval
 */

const axios = require('axios');

// Configuration
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8001/api';
const TEST_TOKEN = process.env.TEST_TOKEN || 'your_test_token_here';

// Test user credentials - UPDATE THESE WITH VALID CREDENTIALS
const TEST_USER = {
  email: 'test@example.com',
  password: 'password123'
};

// Test order data following the complete specification
const COMPREHENSIVE_ORDER_DATA = {
  amount: 2332, // Total amount matching the specification
  cart: [
    {
      id: "68da56fc0561b958f6694e35", // Use a valid product ID from your database
      name: "Premium Cotton T-Shirt",
      quantity: 2,
      price: 1200, // Per unit price
      size: "LARGE",
      sku: "TSHIRT-BLUE-L-001",
      color: "Blue",
      weight: 200, // 200g per item
      dimensions: {
        length: 30,
        width: 25,
        height: 2
      }
    }
  ],
  staticAddress: {
    firstName: "Rithik",
    lastName: "Mahajan",
    email: "user@gmail.com",
    phoneNumber: "+917006114695",
    address: "House No. 123, Street Name",
    apartment: "Near Landmark",
    city: "Jammu",
    state: "Jammu and Kashmir",
    country: "India",
    pinCode: "180001",
    landmark: "Near City Mall"
  },
  orderNotes: "Test order for comprehensive Shiprocket integration",
  paymentMethod: "razorpay"
};

// Color coding for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  log(`\n${'='.repeat(60)}`, 'cyan');
  log(`🧪 ${title}`, 'bright');
  log('='.repeat(60), 'cyan');
}

async function makeRequest(endpoint, method = 'GET', data = null, token = null) {
  try {
    const config = {
      method,
      url: `${API_BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      config.data = data;
    }

    const response = await axios(config);
    return {
      success: true,
      status: response.status,
      data: response.data
    };
  } catch (error) {
    return {
      success: false,
      status: error.response?.status || 0,
      data: error.response?.data || { error: error.message }
    };
  }
}

async function authenticateUser() {
  logSection('USER AUTHENTICATION');
  
  log('📧 Attempting to authenticate user...', 'blue');
  const authResponse = await makeRequest('/auth/login', 'POST', TEST_USER);
  
  if (authResponse.success && authResponse.data.token) {
    log('✅ Authentication successful!', 'green');
    log(`🔑 Token: ${authResponse.data.token.substring(0, 20)}...`, 'yellow');
    return authResponse.data.token;
  } else {
    log('❌ Authentication failed!', 'red');
    log(`📋 Response: ${JSON.stringify(authResponse.data, null, 2)}`, 'red');
    return null;
  }
}

async function testOrderCreation(token) {
  logSection('COMPREHENSIVE ORDER CREATION TEST');
  
  log('📦 Creating order with comprehensive data structure...', 'blue');
  log(`💰 Order Amount: ₹${COMPREHENSIVE_ORDER_DATA.amount}`, 'yellow');
  log(`📦 Items: ${COMPREHENSIVE_ORDER_DATA.cart.length}`, 'yellow');
  log(`📍 Delivery: ${COMPREHENSIVE_ORDER_DATA.staticAddress.city}, ${COMPREHENSIVE_ORDER_DATA.staticAddress.state}`, 'yellow');
  
  const response = await makeRequest('/razorpay/create-order', 'POST', COMPREHENSIVE_ORDER_DATA, token);
  
  if (response.success) {
    log('✅ Order creation successful!', 'green');
    log(`🆔 Razorpay Order ID: ${response.data.id}`, 'green');
    log(`🗄️ Database Order ID: ${response.data.database_order_id}`, 'green');
    log(`💵 Amount: ₹${response.data.amount}`, 'green');
    
    // Log comprehensive order details
    if (response.data.order_details) {
      log('\n📊 Order Details:', 'cyan');
      log(`   • Items Count: ${response.data.order_details.items_count}`, 'cyan');
      log(`   • Calculated Amount: ₹${response.data.order_details.calculated_amount}`, 'cyan');
      log(`   • Final Amount: ₹${response.data.order_details.final_amount}`, 'cyan');
    }
    
    if (response.data.customer_details) {
      log('\n👤 Customer Details:', 'cyan');
      log(`   • Name: ${response.data.customer_details.name}`, 'cyan');
      log(`   • Email: ${response.data.customer_details.email}`, 'cyan');
      log(`   • Contact: ${response.data.customer_details.contact}`, 'cyan');
    }
    
    return {
      razorpayOrderId: response.data.id,
      databaseOrderId: response.data.database_order_id,
      amount: response.data.amount
    };
  } else {
    log('❌ Order creation failed!', 'red');
    log(`📋 Status: ${response.status}`, 'red');
    log(`📋 Response: ${JSON.stringify(response.data, null, 2)}`, 'red');
    return null;
  }
}

async function testPaymentVerification(orderData, token) {
  logSection('PAYMENT VERIFICATION & SHIPROCKET INTEGRATION TEST');
  
  log('💳 Simulating payment verification...', 'blue');
  log('⚠️  Note: Using mock payment data for testing', 'yellow');
  
  // Mock payment verification data (in real scenario, this comes from Razorpay)
  const mockPaymentData = {
    razorpay_payment_id: `pay_mock_${Date.now()}`,
    razorpay_order_id: orderData.razorpayOrderId,
    razorpay_signature: 'mock_signature_for_testing'
  };
  
  log(`🔍 Mock Payment ID: ${mockPaymentData.razorpay_payment_id}`, 'yellow');
  
  const response = await makeRequest('/razorpay/verify-payment', 'POST', mockPaymentData, token);
  
  if (response.success) {
    log('✅ Payment verification successful!', 'green');
    log('🚀 Automatic Shiprocket order creation initiated!', 'green');
    
    if (response.data.order) {
      log('\n📋 Order Details:', 'cyan');
      log(`   • Order ID: ${response.data.order._id}`, 'cyan');
      log(`   • Payment Status: ${response.data.order.payment_status}`, 'cyan');
      log(`   • Shipping Status: ${response.data.order.shipping_status}`, 'cyan');
      log(`   • Total Price: ₹${response.data.order.total_price}`, 'cyan');
    }
    
    return response.data.order;
  } else {
    log('❌ Payment verification failed!', 'red');
    log(`📋 Status: ${response.status}`, 'red');
    log(`📋 Response: ${JSON.stringify(response.data, null, 2)}`, 'red');
    return null;
  }
}

async function testShippingStatus(orderId, token) {
  logSection('SHIPPING STATUS MONITORING');
  
  log('📦 Checking shipping status...', 'blue');
  
  // Poll shipping status for up to 30 seconds
  const maxAttempts = 6;
  const pollInterval = 5000; // 5 seconds
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    log(`🔄 Attempt ${attempt}/${maxAttempts} - Checking shipping status...`, 'yellow');
    
    const response = await makeRequest(`/razorpay/shipping-status/${orderId}`, 'GET', null, token);
    
    if (response.success && response.data) {
      log(`📋 Current Status: ${response.data.shippingStatus}`, 'cyan');
      
      if (response.data.awbCode) {
        log('✅ AWB Code generated!', 'green');
        log(`🏷️  AWB Code: ${response.data.awbCode}`, 'green');
        log(`🚚 Courier: ${response.data.courierName}`, 'green');
        log(`🔗 Tracking URL: ${response.data.trackingUrl}`, 'green');
        return response.data;
      }
      
      if (response.data.shippingError) {
        log('❌ Shipping error detected!', 'red');
        log(`📋 Error: ${response.data.shippingError}`, 'red');
        return response.data;
      }
    }
    
    if (attempt < maxAttempts) {
      log(`⏱️  Waiting ${pollInterval/1000} seconds before next check...`, 'yellow');
      await new Promise(resolve => setTimeout(resolve, pollInterval));
    }
  }
  
  log('⚠️  Shipping processing is taking longer than expected', 'yellow');
  log('🔍 Check server logs for detailed Shiprocket integration status', 'yellow');
  return null;
}

async function testEnhancedOrderRetrieval(orderId, token) {
  logSection('ENHANCED ORDER DETAILS RETRIEVAL');
  
  log('📋 Fetching enhanced order details for admin panel...', 'blue');
  
  const response = await makeRequest(`/orders/admin/orders/${orderId}/enhanced`, 'GET', null, token);
  
  if (response.success && response.data) {
    log('✅ Enhanced order details retrieved successfully!', 'green');
    
    const order = response.data;
    
    log('\n👤 Customer Information:', 'cyan');
    log(`   • Name: ${order.customer?.name}`, 'cyan');
    log(`   • Email: ${order.customer?.email}`, 'cyan');
    log(`   • Phone: ${order.customer?.phone}`, 'cyan');
    log(`   • Is Guest: ${order.customer?.isGuest}`, 'cyan');
    
    log('\n📍 Shipping Address:', 'cyan');
    log(`   • Address: ${order.shippingAddress?.addressLine1}`, 'cyan');
    log(`   • City: ${order.shippingAddress?.city}`, 'cyan');
    log(`   • State: ${order.shippingAddress?.state}`, 'cyan');
    log(`   • Pin Code: ${order.shippingAddress?.pinCode}`, 'cyan');
    
    log('\n🛒 Cart Items:', 'cyan');
    order.cartItems?.forEach((item, index) => {
      log(`   ${index + 1}. ${item.name} (${item.size}) - Qty: ${item.quantity} - ₹${item.totalPrice}`, 'cyan');
    });
    
    log('\n💰 Order Summary:', 'cyan');
    log(`   • Subtotal: ₹${order.orderSummary?.subtotal}`, 'cyan');
    log(`   • Shipping: ₹${order.orderSummary?.shippingCharges}`, 'cyan');
    log(`   • Tax: ₹${order.orderSummary?.taxAmount}`, 'cyan');
    log(`   • Total: ₹${order.orderSummary?.totalAmount}`, 'cyan');
    log(`   • Free Delivery: ${order.orderSummary?.freeDeliveryApplied}`, 'cyan');
    
    log('\n💳 Payment Details:', 'cyan');
    log(`   • Method: ${order.paymentDetails?.paymentMethod}`, 'cyan');
    log(`   • Status: ${order.paymentDetails?.paymentStatus}`, 'cyan');
    log(`   • Amount Paid: ₹${order.paymentDetails?.amountPaid}`, 'cyan');
    log(`   • Gateway Fee: ₹${order.paymentDetails?.gatewayFee}`, 'cyan');
    
    log('\n🚚 Shiprocket Integration:', 'cyan');
    const shiprocket = order.shiprocketData?.orderDetails;
    if (shiprocket) {
      log(`   • Shiprocket Order ID: ${shiprocket.shiprocket_order_id || 'Pending'}`, 'cyan');
      log(`   • Shipment ID: ${shiprocket.shipment_id || 'Pending'}`, 'cyan');
      log(`   • AWB Code: ${shiprocket.awb_code || 'Pending'}`, 'cyan');
      log(`   • Courier: ${shiprocket.courier_name || 'Pending'}`, 'cyan');
      log(`   • Tracking URL: ${shiprocket.tracking_url || 'Pending'}`, 'cyan');
    }
    
    log('\n📊 Order Metadata:', 'cyan');
    log(`   • Order Number: ${order.orderMetadata?.orderNumber}`, 'cyan');
    log(`   • Source: ${order.orderMetadata?.source}`, 'cyan');
    log(`   • Priority: ${order.orderMetadata?.priority}`, 'cyan');
    log(`   • Estimated Delivery: ${order.orderMetadata?.estimatedDelivery}`, 'cyan');
    
    return order;
  } else {
    log('❌ Failed to retrieve enhanced order details!', 'red');
    log(`📋 Status: ${response.status}`, 'red');
    log(`📋 Response: ${JSON.stringify(response.data, null, 2)}`, 'red');
    return null;
  }
}

async function testEnhancedOrdersList(token) {
  logSection('ENHANCED ORDERS LIST FOR ADMIN PANEL');
  
  log('📊 Fetching enhanced orders list for admin panel...', 'blue');
  
  const response = await makeRequest('/orders/admin/orders/enhanced?limit=5', 'GET', null, token);
  
  if (response.success && response.data) {
    log('✅ Enhanced orders list retrieved successfully!', 'green');
    
    const { orders, pagination, summary } = response.data;
    
    log(`\n📈 Summary:`, 'cyan');
    log(`   • Total Orders: ${pagination.totalOrders}`, 'cyan');
    log(`   • Total Revenue: ₹${summary.totalRevenue}`, 'cyan');
    log(`   • Average Order Value: ₹${summary.averageOrderValue.toFixed(2)}`, 'cyan');
    log(`   • Total Items Sold: ${summary.totalItemsSold}`, 'cyan');
    
    log(`\n📋 Recent Orders (${orders.length} shown):`, 'cyan');
    orders.forEach((order, index) => {
      log(`   ${index + 1}. ${order.orderNumber} - ${order.customer.name} - ₹${order.orderSummary.totalAmount} - ${order.status.orderStatus}`, 'cyan');
    });
    
    return response.data;
  } else {
    log('❌ Failed to retrieve enhanced orders list!', 'red');
    log(`📋 Status: ${response.status}`, 'red');
    return null;
  }
}

async function runComprehensiveTest() {
  logSection('COMPREHENSIVE ORDER & SHIPROCKET INTEGRATION TEST');
  
  log('🎯 This test will verify the complete order lifecycle:', 'bright');
  log('   1. User Authentication', 'bright');
  log('   2. Order Creation with comprehensive data', 'bright');
  log('   3. Payment Verification', 'bright');
  log('   4. Automatic Shiprocket integration', 'bright');
  log('   5. Enhanced order details retrieval', 'bright');
  log('   6. Admin panel orders list', 'bright');
  
  try {
    // Step 1: Authenticate
    const token = await authenticateUser();
    if (!token) {
      log('❌ Test failed at authentication step', 'red');
      return;
    }
    
    // Step 2: Create Order
    const orderData = await testOrderCreation(token);
    if (!orderData) {
      log('❌ Test failed at order creation step', 'red');
      return;
    }
    
    // Step 3: Verify Payment
    const verifiedOrder = await testPaymentVerification(orderData, token);
    if (!verifiedOrder) {
      log('❌ Test failed at payment verification step', 'red');
      return;
    }
    
    // Step 4: Monitor Shipping Status
    const shippingStatus = await testShippingStatus(verifiedOrder._id, token);
    
    // Step 5: Test Enhanced Order Retrieval
    const enhancedOrder = await testEnhancedOrderRetrieval(verifiedOrder._id, token);
    
    // Step 6: Test Enhanced Orders List
    const ordersList = await testEnhancedOrdersList(token);
    
    // Final Summary
    logSection('TEST COMPLETION SUMMARY');
    
    log('✅ Authentication: PASSED', 'green');
    log('✅ Order Creation: PASSED', 'green');
    log('✅ Payment Verification: PASSED', 'green');
    log(`${shippingStatus && shippingStatus.awbCode ? '✅' : '⚠️ '} Shiprocket Integration: ${shippingStatus && shippingStatus.awbCode ? 'PASSED' : 'IN PROGRESS'}`, shippingStatus && shippingStatus.awbCode ? 'green' : 'yellow');
    log(`${enhancedOrder ? '✅' : '❌'} Enhanced Order Details: ${enhancedOrder ? 'PASSED' : 'FAILED'}`, enhancedOrder ? 'green' : 'red');
    log(`${ordersList ? '✅' : '❌'} Enhanced Orders List: ${ordersList ? 'PASSED' : 'FAILED'}`, ordersList ? 'green' : 'red');
    
    log('\n🎉 COMPREHENSIVE ORDER CREATION & SHIPROCKET INTEGRATION TEST COMPLETED!', 'bright');
    
    if (shippingStatus && shippingStatus.awbCode) {
      log(`\n🏷️  Your test order AWB: ${shippingStatus.awbCode}`, 'green');
      log(`🔗 Track at: ${shippingStatus.trackingUrl}`, 'green');
    }
    
  } catch (error) {
    log(`❌ Test failed with error: ${error.message}`, 'red');
    console.error(error);
  }
}

// Run the test
if (require.main === module) {
  runComprehensiveTest();
}

module.exports = {
  runComprehensiveTest,
  makeRequest,
  COMPREHENSIVE_ORDER_DATA
};
