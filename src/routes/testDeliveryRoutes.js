const express = require('express');
const router = express.Router();
const { 
  getDeliveryOptionsByCountry, 
  calculateShippingCost, 
  checkFreeDeliveryEligibility,
  getDeliveryTabs 
} = require('../utils/deliveryUtils');

// Test endpoint for delivery configuration
router.get('/test-delivery/:country', (req, res) => {
  try {
    const { country } = req.params;
    const { cartTotal = 0, cartWeight = 1 } = req.query;
    
    console.log(`🧪 Testing delivery for ${country} with cart total: ₹${cartTotal}, weight: ${cartWeight}kg`);
    
    const deliveryOptions = getDeliveryOptionsByCountry(country, parseFloat(cartTotal), parseFloat(cartWeight));
    const freeDeliveryCheck = checkFreeDeliveryEligibility(country, parseFloat(cartTotal));
    const deliveryTabs = getDeliveryTabs(country);
    
    // Test shipping cost calculations
    const shippingTests = [];
    
    if (deliveryOptions.length > 0) {
      for (const option of deliveryOptions) {
        try {
          const shippingCost = calculateShippingCost(option.id, country, parseFloat(cartTotal), parseFloat(cartWeight));
          shippingTests.push({
            optionId: option.id,
            optionName: option.name,
            result: shippingCost
          });
        } catch (error) {
          shippingTests.push({
            optionId: option.id,
            optionName: option.name,
            error: error.message
          });
        }
      }
    }
    
    res.json({
      success: true,
      testParameters: {
        country,
        cartTotal: parseFloat(cartTotal),
        cartWeight: parseFloat(cartWeight)
      },
      results: {
        deliveryOptions,
        freeDeliveryEligibility: freeDeliveryCheck,
        deliveryTabs,
        shippingCostTests: shippingTests
      },
      summary: {
        totalOptions: deliveryOptions.length,
        freeDeliveryAvailable: freeDeliveryCheck.eligible,
        freeOptionsCount: deliveryOptions.filter(opt => opt.cost === 0).length
      }
    });
    
  } catch (error) {
    console.error('Delivery test error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      stack: error.stack
    });
  }
});

module.exports = router;
