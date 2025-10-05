const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config({ path: './server.env' });

// Import models and controllers
const Item = require('./src/models/Item.js');
const { findSizeVariant } = require('./src/utils/skuUtils');
const { calculateEffectivePrice } = require('./src/utils/priceCalculation');

async function testOrderCreation() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');
    
    // Simulate the exact request from frontend
    const testRequest = {
      amount: 50,
      cart: [
        {
          id: "68da56fc0561b958f6694e35",
          name: "Product 48",
          quantity: 1,
          price: 0,
          size: "small",
          sku: "PRODUCT48-SMALL-1759589167579-0",
          description: "This is a description for Product 48."
        }
      ],
      staticAddress: {
        firstName: "Rithik",
        lastName: "Mahajan",
        email: "R@gmail.com",
        phoneNumber: "+917006114695",
        address: "Ddd",
        pinCode: "180001",
        addressLine2: "",
        city: "Jammu",
        state: "Jammu",
        country: "India",
        addressType: "HOME",
        landmark: ""
      },
      orderNotes: "Delivery via Free Delivery",
      paymentMethod: "razorpay"
    };

    console.log('🛒 Testing cart validation with request:', JSON.stringify(testRequest, null, 2));
    
    const { cart } = testRequest;
    
    // Extract item IDs (handle both 'id' and 'itemId' for compatibility)
    const itemIds = cart.map(cartItem => cartItem.itemId || cartItem.id);
    console.log('📝 Item IDs to lookup:', itemIds);

    // Validate itemIds
    if (!itemIds.every(id => mongoose.Types.ObjectId.isValid(id))) {
      console.error('❌ Invalid item IDs');
      return;
    }

    // Check if all items exist
    const existingItems = await Item.find({ _id: { $in: itemIds } });
    console.log(`✅ Found ${existingItems.length} items in database`);
    
    if (existingItems.length !== itemIds.length) {
      console.error('❌ Some items not found');
      return;
    }

    // Enhanced cart validation
    const itemDetails = await Item.find({ _id: { $in: itemIds } });
    const validatedCart = [];
    
    for (const cartItem of cart) {
      const itemId = cartItem.itemId || cartItem.id;
      const detail = itemDetails.find(d => d._id.toString() === itemId);
      
      if (!detail) {
        console.error(`❌ Item not found for ID: ${itemId}`);
        continue;
      }
      
      console.log(`🔍 Processing item: ${detail.productName}`);
      console.log(`Cart item data:`, {
        sku: cartItem.sku,
        size: cartItem.size,
        price: cartItem.price,
        quantity: cartItem.quantity
      });
      
      console.log(`Database item sizes:`, detail.sizes.map(s => ({
        sku: s.sku,
        size: s.size,
        stock: s.stock,
        regularPrice: s.regularPrice,
        salePrice: s.salePrice
      })));
      
      // This is where the error might occur
      try {
        const sizeVariant = findSizeVariant(detail.sizes, cartItem.sku, cartItem.size);
        
        if (!sizeVariant) {
          console.error(`❌ No size variant found for ${detail.productName}:`, {
            requestedSku: cartItem.sku,
            requestedSize: cartItem.size,
            availableSizes: detail.sizes.map(s => ({ sku: s.sku, size: s.size }))
          });
          continue;
        }
        
        console.log(`✅ Found size variant:`, {
          sku: sizeVariant.sku,
          size: sizeVariant.size,
          stock: sizeVariant.stock,
          regularPrice: sizeVariant.regularPrice,
          salePrice: sizeVariant.salePrice
        });
        
        // Check stock
        const availableStock = sizeVariant.stock || sizeVariant.quantity || 0;
        if (availableStock < cartItem.quantity) {
          console.error(`❌ Insufficient stock: Available ${availableStock}, Requested ${cartItem.quantity}`);
          continue;
        }
        
        // Calculate effective price
        const priceCalculation = calculateEffectivePrice(sizeVariant);
        console.log(`💰 Price calculation:`, priceCalculation);
        
        validatedCart.push({
          ...cartItem,
          itemId: itemId,
          sku: sizeVariant.sku,
          size: sizeVariant.size,
          price: priceCalculation.effectivePrice,
          originalPrice: priceCalculation.originalPrice,
          salePrice: priceCalculation.salePrice,
          priceType: priceCalculation.priceType
        });
        
      } catch (itemError) {
        console.error(`❌ Error processing item ${detail.productName}:`, itemError.message);
        console.error('Stack:', itemError.stack);
      }
    }
    
    console.log(`✅ Validated ${validatedCart.length} cart items successfully`);
    console.log('Validated cart:', JSON.stringify(validatedCart, null, 2));
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
}

testOrderCreation();
