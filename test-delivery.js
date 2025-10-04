// Test script for delivery options
const { 
  getDeliveryOptionsByCountry, 
  calculateShippingCost, 
  checkFreeDeliveryEligibility 
} = require('./src/utils/deliveryUtils');

console.log('🧪 Testing Free Delivery Configuration for India\n');

// Test 1: Check delivery options for India with small cart
console.log('📦 Test 1: Delivery options for India (₹100 cart, 1kg)');
const options1 = getDeliveryOptionsByCountry('India', 100, 1);
console.log(JSON.stringify(options1, null, 2));

// Test 2: Check free delivery eligibility
console.log('\n🆓 Test 2: Free delivery eligibility for India (₹100 cart)');
const eligibility = checkFreeDeliveryEligibility('India', 100);
console.log(JSON.stringify(eligibility, null, 2));

// Test 3: Calculate shipping cost for free delivery
console.log('\n💰 Test 3: Calculate shipping cost for free delivery');
try {
  const cost1 = calculateShippingCost('free_delivery_india', 'India', 100, 1);
  console.log(JSON.stringify(cost1, null, 2));
} catch (error) {
  console.error('Error:', error.message);
}

// Test 4: Calculate shipping cost for express delivery
console.log('\n⚡ Test 4: Calculate shipping cost for express delivery');
try {
  const cost2 = calculateShippingCost('express_delivery_india', 'India', 100, 1);
  console.log(JSON.stringify(cost2, null, 2));
} catch (error) {
  console.error('Error:', error.message);
}

// Test 5: Test with international location
console.log('\n🌍 Test 5: Delivery options for USA (₹100 cart, 1kg)');
const options2 = getDeliveryOptionsByCountry('USA', 100, 1);
console.log(JSON.stringify(options2, null, 2));

console.log('\n✅ All tests completed!');
