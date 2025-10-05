/**
 * 🧪 ENHANCED PRICING SYSTEM TEST
 * Tests the comprehensive price calculation system with regular/sale price handling
 */

const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:3000';
const TEST_TOKEN = 'your-jwt-token-here'; // Replace with actual token

// Test data with mixed regular and sale price items
const TEST_CART_SCENARIOS = [
  {
    name: "Mixed Regular and Sale Price Cart",
    description: "Tests cart with both regular price items and sale price items",
    cart: [
      {
        itemId: "YOUR_ITEM_ID_1", // Replace with actual item ID
        id: "YOUR_ITEM_ID_1",
        sku: "ITEM1-M-001",
        size: "M",
        quantity: 2,
        price: 1200 // Frontend price
      },
      {
        itemId: "YOUR_ITEM_ID_2", // Replace with actual item ID
        id: "YOUR_ITEM_ID_2", 
        sku: "ITEM2-L-002",
        size: "L",
        quantity: 1,
        price: 800 // Frontend price
      }
    ]
  },
  {
    name: "Sale Items Only Cart",
    description: "Tests cart with only items on sale",
    cart: [
      {
        itemId: "YOUR_SALE_ITEM_ID_1", // Replace with actual sale item ID
        id: "YOUR_SALE_ITEM_ID_1",
        sku: "SALE1-S-001",
        size: "S",
        quantity: 3,
        price: 600 // Frontend price
      }
    ]
  },
  {
    name: "Regular Price Only Cart",
    description: "Tests cart with only regular price items",
    cart: [
      {
        itemId: "YOUR_REGULAR_ITEM_ID_1", // Replace with actual regular item ID
        id: "YOUR_REGULAR_ITEM_ID_1",
        sku: "REG1-XL-001",
        size: "XL",
        quantity: 1,
        price: 1500 // Frontend price
      }
    ]
  }
];

const TEST_ADDRESS = {
  firstName: "Test",
  lastName: "User",
  email: "test@yoraa.in",
  phone: "9876543210",
  address: "123 Test Street",
  city: "Mumbai",
  state: "Maharashtra",
  country: "India",
  pincode: "400001"
};

// Test functions
async function testCreateOrderWithEnhancedPricing(scenario) {
  console.log(`\n🧪 Testing: ${scenario.name}`);
  console.log(`📝 Description: ${scenario.description}`);
  console.log(`📦 Cart items: ${scenario.cart.length}`);

  try {
    const response = await axios.post(`${BASE_URL}/api/payment/create-order`, {
      cart: scenario.cart,
      amount: scenario.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      address: TEST_ADDRESS
    }, {
      headers: {
        'Authorization': `Bearer ${TEST_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`✅ Order created successfully!`);
    console.log(`🆔 Razorpay Order ID: ${response.data.id}`);
    console.log(`💰 Amount: ₹${response.data.amount / 100}`);
    console.log(`📊 Enhanced Response:`, {
      hasEnhancedPricing: !!response.data.cart_calculation,
      totalSavings: response.data.cart_calculation?.total_savings || 0,
      averageDiscount: response.data.cart_calculation?.average_discount || 0,
      hasSaleItems: response.data.cart_calculation?.has_sale_items || false
    });

    return {
      success: true,
      orderId: response.data.id,
      data: response.data
    };

  } catch (error) {
    console.log(`❌ Test failed:`, error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data || error.message
    };
  }
}

async function testGetOrderDetails(razorpayOrderId) {
  console.log(`\n🔍 Testing: Get Order Details`);
  console.log(`🆔 Order ID: ${razorpayOrderId}`);

  try {
    const response = await axios.get(`${BASE_URL}/api/orders/${razorpayOrderId}`, {
      headers: {
        'Authorization': `Bearer ${TEST_TOKEN}`
      }
    });

    console.log(`✅ Order details retrieved successfully!`);
    console.log(`📊 Enhanced Order Data:`, {
      orderId: response.data.order._id,
      totalPrice: response.data.order.total_price,
      itemCount: response.data.order.item_quantities?.length || 0,
      hasEnhancedPricing: !!response.data.order.cart_calculation,
      pricingBreakdown: response.data.order.cart_calculation ? {
        subtotal: response.data.order.cart_calculation.subtotal,
        totalSavings: response.data.order.cart_calculation.total_savings,
        averageDiscount: response.data.order.cart_calculation.average_discount,
        hasSaleItems: response.data.order.cart_calculation.has_sale_items
      } : 'Not available',
      enhancedItemData: response.data.order.item_quantities?.map(item => ({
        itemId: item.item_id,
        sku: item.sku,
        size: item.size,
        price: item.price,
        priceType: item.price_type,
        isOnSale: item.is_on_sale,
        savings: item.savings,
        discountPercentage: item.discount_percentage
      })) || []
    });

    return {
      success: true,
      data: response.data
    };

  } catch (error) {
    console.log(`❌ Get order details failed:`, error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data || error.message
    };
  }
}

async function testPriceCalculationUtility() {
  console.log(`\n🧮 Testing: Price Calculation Utility Functions`);
  
  // Test price calculation with mock data
  const mockSizeVariants = [
    {
      size: "M",
      sku: "TEST-M-001",
      regularPrice: 1200,
      salePrice: 900, // 25% discount
      stock: 10
    },
    {
      size: "L", 
      sku: "TEST-L-001",
      regularPrice: 1500,
      salePrice: null, // No sale price
      stock: 5
    }
  ];

  console.log(`📊 Mock Size Variants:`, mockSizeVariants);
  
  // Import price calculation functions (you'll need to adjust the path)
  try {
    const { 
      calculateEffectivePrice, 
      validateItemPrice, 
      calculateCartTotal,
      formatPrice 
    } = require('./src/utils/priceCalculation.js');

    // Test calculateEffectivePrice
    mockSizeVariants.forEach((variant, index) => {
      const priceCalc = calculateEffectivePrice(variant);
      console.log(`💰 Size ${variant.size} Price Calculation:`, {
        effectivePrice: formatPrice(priceCalc.effectivePrice),
        priceType: priceCalc.priceType,
        isOnSale: priceCalc.isOnSale,
        savings: formatPrice(priceCalc.savings),
        discountPercentage: `${priceCalc.discountPercentage}%`
      });
    });

    console.log(`✅ Price calculation utility tests completed!`);
    return { success: true };

  } catch (error) {
    console.log(`❌ Price calculation utility test failed:`, error.message);
    return { success: false, error: error.message };
  }
}

// Main test runner
async function runEnhancedPricingTests() {
  console.log(`🚀 ENHANCED PRICING SYSTEM TEST SUITE`);
  console.log(`========================================`);
  console.log(`🔗 Base URL: ${BASE_URL}`);
  console.log(`🕐 Test started at: ${new Date().toISOString()}`);

  const results = {
    utilityTests: await testPriceCalculationUtility(),
    orderCreationTests: [],
    orderRetrievalTests: []
  };

  // Test each cart scenario
  for (const scenario of TEST_CART_SCENARIOS) {
    const createResult = await testCreateOrderWithEnhancedPricing(scenario);
    results.orderCreationTests.push({
      scenario: scenario.name,
      result: createResult
    });

    // If order creation succeeded, test order retrieval
    if (createResult.success) {
      const retrievalResult = await testGetOrderDetails(createResult.orderId);
      results.orderRetrievalTests.push({
        orderId: createResult.orderId,
        result: retrievalResult
      });
    }
  }

  // Summary
  console.log(`\n📊 TEST RESULTS SUMMARY`);
  console.log(`========================`);
  console.log(`🧮 Utility Tests: ${results.utilityTests.success ? '✅ PASSED' : '❌ FAILED'}`);
  console.log(`📦 Order Creation Tests: ${results.orderCreationTests.filter(t => t.result.success).length}/${results.orderCreationTests.length} PASSED`);
  console.log(`🔍 Order Retrieval Tests: ${results.orderRetrievalTests.filter(t => t.result.success).length}/${results.orderRetrievalTests.length} PASSED`);
  
  const allTestsPassed = results.utilityTests.success && 
                        results.orderCreationTests.every(t => t.result.success) &&
                        results.orderRetrievalTests.every(t => t.result.success);
  
  console.log(`\n🎯 OVERALL RESULT: ${allTestsPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);
  
  return results;
}

// Instructions for running the test
if (require.main === module) {
  console.log(`📋 ENHANCED PRICING SYSTEM TEST INSTRUCTIONS`);
  console.log(`==============================================`);
  console.log(`1. Update TEST_TOKEN with a valid JWT token`);
  console.log(`2. Replace item IDs in TEST_CART_SCENARIOS with actual item IDs from your database`);
  console.log(`3. Ensure your backend server is running on ${BASE_URL}`);
  console.log(`4. Run: node test-enhanced-pricing-system.js`);
  console.log(`\n⚠️  Configure the test data above before running!`);
  
  // Uncomment the line below after configuration
  // runEnhancedPricingTests();
}

module.exports = {
  runEnhancedPricingTests,
  testCreateOrderWithEnhancedPricing,
  testGetOrderDetails,
  testPriceCalculationUtility
};
