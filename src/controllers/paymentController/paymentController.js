const Razorpay = require("razorpay");
const crypto = require("crypto");
const Order = require("../../models/Order");
const { uploadMultipart, deleteFileFromS3 } = require("../../utils/S3");
const mongoose = require("mongoose");
const Item = require("../../models/Item");
const { findSizeVariant } = require("../../utils/skuUtils");

// Import currency and delivery utilities
const { 
  getCurrencyByCountry, 
  convertPrice, 
  formatPriceWithCurrency
} = require("../../utils/currencyUtils");
const { 
  calculateShippingCost, 
  isIndianLocation 
} = require("../../utils/deliveryUtils");

// Razorpay configuration with environment variables
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || "rzp_live_VRU7ggfYLI7DWV";
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "OIOED3FhjWxW2dZ2peNe";

// 🧪 Test Order Flow - Verify automatic order creation system
exports.testOrderFlow = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid order ID" 
      });
    }

    const order = await Order.findById(orderId).populate('items').populate('user');
    
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: "Order not found" 
      });
    }

    // Verify user owns this order (security check)
    if (order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: "Access denied - not your order" 
      });
    }

    const flowStatus = {
      orderId: orderId,
      orderCreated: !!order,
      paymentStatus: order.payment_status,
      razorpayOrderId: order.razorpay_order_id,
      razorpayPaymentId: order.razorpay_payment_id,
      shippingStatus: order.shipping_status,
      shiprocketOrderId: order.shiprocket_orderId,
      shipmentId: order.shiprocket_shipment_id,
      awbCode: order.awb_code,
      courierPartner: order.courier_name,
      autoAssigned: order.auto_assigned,
      trackingUrl: order.tracking_url,
      expectedDelivery: order.expected_delivery_date,
      orderTotal: order.total_price,
      itemsCount: order.items.length,
      customerDetails: {
        name: `${order.address.firstName} ${order.address.lastName}`,
        email: order.address.email,
        phone: order.address.phoneNumber,
        address: `${order.address.address}, ${order.address.city}, ${order.address.state} - ${order.address.pinCode}`
      },
      timestamps: {
        orderCreated: order.created_at,
        paymentVerified: order.payment_verified_at,
        shippingStarted: order.shipping_started_at,
        shippingCompleted: order.shipping_completed_at,
        shippingFailed: order.shipping_failed_at
      },
      errors: {
        shippingError: order.shipping_error || null
      }
    };

    // Determine overall flow status
    let overallStatus = 'INCOMPLETE';
    if (order.payment_status === 'Paid' && order.shipping_status === 'SHIPPED' && order.awb_code) {
      overallStatus = 'FULLY_AUTOMATED_SUCCESS';
    } else if (order.payment_status === 'Paid' && order.shipping_status === 'PROCESSING') {
      overallStatus = 'PAYMENT_SUCCESS_SHIPPING_IN_PROGRESS';
    } else if (order.payment_status === 'Paid' && order.shipping_status === 'FAILED') {
      overallStatus = 'PAYMENT_SUCCESS_SHIPPING_FAILED';
    } else if (order.payment_status === 'Pending') {
      overallStatus = 'AWAITING_PAYMENT';
    }

    res.json({
      success: true,
      message: "Order flow status retrieved successfully",
      overallStatus,
      flowStatus,
      recommendations: overallStatus === 'PAYMENT_SUCCESS_SHIPPING_FAILED' 
        ? ['Check shipping error details', 'Retry shipping from admin panel', 'Verify Shiprocket API credentials']
        : overallStatus === 'FULLY_AUTOMATED_SUCCESS'
        ? ['Order fully automated successfully!', 'Customer can track shipment', 'No action required']
        : ['Monitor order progress', 'Check logs for any errors']
    });

  } catch (error) {
    console.error("Test order flow error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Error testing order flow",
      error: error.message 
    });
  }
};

const razorpay = new Razorpay({
  key_id: RAZORPAY_KEY_ID,
  key_secret: RAZORPAY_KEY_SECRET,
});

const SHIPROCKET_API_BASE = "https://apiv2.shiprocket.in/v1/external";
const SHIPROCKET_EMAIL = "contact@yoraa.in";
const SHIPROCKET_PASSWORD = "R@2727thik";

// Create Order
exports.createOrder = async (req, res) => {
  try {
    const { amount, cart, staticAddress, deliveryOption } = req.body;
    const userId = req.user._id;

    console.log("🛒 CREATE ORDER REQUEST:");
    console.log("amount:", amount);
    console.log("cart:", JSON.stringify(cart, null, 2));
    console.log("staticAddress:", JSON.stringify(staticAddress, null, 2));
    console.log("deliveryOption:", deliveryOption);
    console.log("userId:", userId);

    // Enhanced field validation with detailed logging
    console.log("🔍 REQUEST VALIDATION:");
    console.log("Request body:", JSON.stringify(req.body, null, 2));
    console.log("User from auth:", req.user ? { id: req.user._id, email: req.user.email } : "No user");
    
    if (!amount || !cart || !staticAddress) {
      console.error("❌ Missing required fields:", {
        has_amount: !!amount,
        amount_value: amount,
        has_cart: !!cart,
        cart_length: cart ? cart.length : 0,
        has_staticAddress: !!staticAddress,
        staticAddress_keys: staticAddress ? Object.keys(staticAddress) : []
      });
      return res.status(400).json({ 
        error: "Missing required fields: amount, cart, and staticAddress are required",
        details: {
          amount: !!amount,
          cart: !!cart && Array.isArray(cart) && cart.length > 0,
          staticAddress: !!staticAddress
        }
      });
    }

    // Enhanced address validation with frontend compatibility
    const requiredAddressFields = ['firstName', 'lastName', 'email', 'phoneNumber', 'address', 'city', 'state', 'pinCode'];
    const missingAddressFields = requiredAddressFields.filter(field => !staticAddress[field]);
    
    if (missingAddressFields.length > 0) {
      console.error("❌ Missing address fields:", missingAddressFields);
      return res.status(400).json({ 
        error: `Missing required address fields: ${missingAddressFields.join(', ')}` 
      });
    }

    // Normalize address format for consistent processing
    const normalizedAddress = {
      firstName: staticAddress.firstName,
      lastName: staticAddress.lastName,
      email: staticAddress.email,
      phoneNumber: staticAddress.phoneNumber,
      address: staticAddress.address,
      city: staticAddress.city,
      state: staticAddress.state,
      pinCode: staticAddress.pinCode,
      country: staticAddress.country || 'India',
      apartment: staticAddress.apartment || staticAddress.unit || '',
      landmark: staticAddress.landmark || ''
    };

    console.log("📍 Normalized delivery address:", normalizedAddress);

    // Determine user location and currency
    const userCountry = staticAddress?.country || 'India';
    const userCurrency = getCurrencyByCountry(userCountry);
    const isIndia = isIndianLocation(userCountry);
    
    console.log("User location context:", { userCountry, userCurrency, isIndia });

    // Validate cart data
    if (!Array.isArray(cart) || cart.length === 0) {
      return res.status(400).json({ error: "Cart is empty or invalid" });
    }

    // Extract item IDs and SKUs from cart (handle both 'id' and 'itemId' for compatibility)
    const itemIds = cart.map(cartItem => cartItem.itemId || cartItem.id);
    const skus = cart.map(cartItem => cartItem.sku);

    // Validate itemIds
    if (!itemIds.every(id => mongoose.Types.ObjectId.isValid(id))) {
      return res.status(400).json({ error: "Invalid item IDs" });
    }

    // Check if all items exist
    const existingItems = await Item.find({ _id: { $in: itemIds } });
    if (existingItems.length !== itemIds.length) {
      return res.status(400).json({ error: "One or more items not found" });
    }

    // Enhanced SKU validation with fallback handling using utility
    const itemDetails = await Item.find({ _id: { $in: itemIds } });
    const validatedCart = [];
    
    for (const cartItem of cart) {
      const itemId = cartItem.itemId || cartItem.id; // Handle both field names
      const detail = itemDetails.find(d => d._id.toString() === itemId);
      if (!detail) {
        return res.status(400).json({ error: `Item not found for item ${itemId}` });
      }
      
      // Use utility function to find size variant with fallback logic
      const sizeVariant = findSizeVariant(detail.sizes, cartItem.sku, cartItem.size);
      
      if (!sizeVariant) {
        return res.status(400).json({ 
          error: `No valid size variant found for item ${detail.productName} (ID: ${cartItem.itemId}). Please ensure the item has at least one size configured with a valid SKU.` 
        });
      }
      
      // Check stock availability
      const availableStock = sizeVariant.stock || sizeVariant.quantity || 0;
      if (availableStock < cartItem.quantity) {
        return res.status(400).json({ 
          error: `Insufficient stock for item ${detail.productName} (${sizeVariant.size}). Available: ${availableStock}, Requested: ${cartItem.quantity}` 
        });
      }
      
      console.log(`✅ Validated cart item: ${detail.productName} - Size: ${sizeVariant.size}, SKU: ${sizeVariant.sku}, Stock: ${availableStock}`);
      
      validatedCart.push({
        ...cartItem,
        itemId: itemId, // Ensure we have itemId field
        sku: sizeVariant.sku,
        size: sizeVariant.size,
        price: sizeVariant.regularPrice || sizeVariant.salePrice || 0,
        itemName: detail.productName
      });
    }

    // Calculate and validate the total amount based on cart items
    let calculatedAmount = 0;
    for (const cartItem of validatedCart) {
      const itemTotal = cartItem.price * cartItem.quantity;
      calculatedAmount += itemTotal;
      console.log(`💰 Item: ${cartItem.itemName} - Price: ₹${cartItem.price} x Qty: ${cartItem.quantity} = ₹${itemTotal}`);
    }
    
    console.log('💵 Amount Validation:');
    console.log('Frontend sent amount:', amount);
    console.log('Backend calculated amount:', calculatedAmount);
    
    // Use calculated amount for accuracy, but warn if there's a mismatch
    let finalAmount = calculatedAmount;
    if (Math.abs(calculatedAmount - amount) > 1) { // Allow 1 rupee difference for rounding
      console.warn('⚠️ Amount mismatch detected!');
      console.warn('Using backend calculated amount for security:', calculatedAmount);
    } else {
      console.log('✅ Amount validation passed');
      finalAmount = amount; // Use frontend amount if it matches
    }

    // Debug Razorpay configuration
    console.log('🔐 Razorpay Configuration Debug:');
    console.log('Key ID (first 10 chars):', RAZORPAY_KEY_ID ? RAZORPAY_KEY_ID.substring(0, 10) + '...' : 'NOT SET');
    console.log('Key Secret (length):', RAZORPAY_KEY_SECRET ? RAZORPAY_KEY_SECRET.length + ' chars' : 'NOT SET');
    
    const options = {
      amount: finalAmount * 100, // Convert to paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1,
      notes: {
        customer_email: staticAddress.email,
        customer_phone: staticAddress.phoneNumber,
        customer_name: `${staticAddress.firstName} ${staticAddress.lastName}`,
        frontend_amount: amount,
        calculated_amount: calculatedAmount
      }
    };

    console.log('💳 Creating Razorpay order with options:', options);

    // Create Razorpay Order
    const order = await razorpay.orders.create(options);
    console.log('✅ Razorpay order created successfully:', order.id);

    // Prepare item_quantities with validated SKUs
    const itemQuantities = validatedCart.map(cartItem => ({
      item_id: cartItem.itemId,
      sku: cartItem.sku,
      quantity: cartItem.quantity,
      size: cartItem.size,
      price: cartItem.price
    }));

    // Save Order in Database with normalized address
    const newOrder = new Order({
      user: userId,
      items: itemIds,
      total_price: finalAmount, // Use validated final amount
      payment_status: "Pending",
      razorpay_order_id: order.id,
      address: normalizedAddress, // Use normalized address format
      item_quantities: itemQuantities,
      shipping_status: "PENDING", // Initialize shipping status
      auto_assigned: false, // Will be set to true when auto-processed
    });

    await newOrder.save();

    console.log('💾 Order saved to database:', {
      orderId: newOrder._id,
      razorpayOrderId: order.id,
      totalPrice: finalAmount,
      itemCount: validatedCart.length,
      customerEmail: staticAddress.email
    });

    // Return enhanced response with amount in rupees (not paise)
    const response = {
      id: order.id,
      amount: finalAmount, // Send amount in rupees, not paise
      amount_paise: order.amount, // Include paise amount for reference
      currency: order.currency,
      status: order.status,
      receipt: order.receipt,
      created_at: order.created_at,
      customer_details: {
        email: staticAddress.email,
        contact: staticAddress.phoneNumber,
        name: `${staticAddress.firstName} ${staticAddress.lastName}`
      },
      order_details: {
        items_count: validatedCart.length,
        calculated_amount: calculatedAmount,
        final_amount: finalAmount,
        frontend_amount: amount
      },
      // Include database order ID for tracking
      database_order_id: newOrder._id
    };

    res.json(response);
    console.log("✅ Razorpay order response sent:", {
      id: order.id,
      amount_rupees: finalAmount,
      amount_paise: order.amount,
      currency: order.currency,
      status: order.status,
      database_order_id: newOrder._id
    });
  } catch (error) {
    console.error("❌ Error creating Razorpay order:", {
      message: error.message,
      stack: error.stack,
      razorpayError: error.error || null,
      statusCode: error.statusCode || null,
      timestamp: new Date().toISOString()
    });
    
    // Provide more specific error messages based on error type
    let errorMessage = "Error creating Razorpay order";
    let statusCode = 500;
    
    if (error.statusCode === 401) {
      errorMessage = "Razorpay authentication failed. Please check API credentials.";
    } else if (error.statusCode === 400) {
      errorMessage = "Invalid order data provided to Razorpay.";
      statusCode = 400;
    } else if (error.message && error.message.includes('validation')) {
      errorMessage = "Order validation failed: " + error.message;
      statusCode = 400;
    }
    
    res.status(statusCode).json({ 
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      timestamp: new Date().toISOString()
    });
  }
};

// Get Shiprocket Token
async function getShiprocketToken() {
  try {
    const response = await fetch(`${SHIPROCKET_API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: SHIPROCKET_EMAIL, password: SHIPROCKET_PASSWORD }),
    });
    const data = await response.json();
    return data.token;
  } catch (error) {
    console.error("Shiprocket Auth Error:", error);
    return null;
  }
}

// Generate AWB with Courier
async function generateAWBWithCourier(shipmentId, token, preferredCourier = null) {
  try {
    // Generate AWB
    const awbResponse = await fetch(`${SHIPROCKET_API_BASE}/courier/assign/awb`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        shipment_id: shipmentId,
      }),
    });

    const awbData = await awbResponse.json();
    console.log("awbData1111111111111", awbData);

    // Check if AWB assignment was successful
    if (awbData.awb_assign_status !== 1) {
      console.error("Failed to generate AWB:", awbData);
      return { success: false, message: "AWB generation failed", error: awbData };
    }

    return {
      success: true,
      message: "AWB generated successfully",
      awbData: awbData.response.data, // Return the nested data object
    };
  } catch (error) {
    console.error("Error generating AWB:", error);
    return { success: false, message: "Error generating AWB", error };
  }
}

// ⚡ FAST Payment Verification (1-2 seconds) - NO Shiprocket blocking
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;

    console.log("🔐 Payment verification started (FAST MODE):", {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature: razorpay_signature ? "***provided***" : "missing",
      timestamp: new Date().toISOString()
    });

    // Validate required fields
    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      console.error("❌ Missing required payment verification fields:", {
        has_payment_id: !!razorpay_payment_id,
        has_order_id: !!razorpay_order_id,
        has_signature: !!razorpay_signature
      });
      return res.status(400).json({ 
        success: false, 
        message: "Missing required payment verification data" 
      });
    }

    // Verify Razorpay Payment Signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    console.log("🔍 Signature verification:", {
      body_string: body,
      expected_signature: expectedSignature,
      received_signature: razorpay_signature,
      key_secret_used: RAZORPAY_KEY_SECRET ? "***configured***" : "missing",
      signatures_match: expectedSignature === razorpay_signature
    });

    if (expectedSignature !== razorpay_signature) {
      console.error("❌ Signature verification failed:", {
        expected: expectedSignature,
        received: razorpay_signature,
        body: body,
        secret_length: RAZORPAY_KEY_SECRET ? RAZORPAY_KEY_SECRET.length : 0
      });
      return res.status(400).json({ 
        success: false, 
        message: "Payment signature verification failed" 
      });
    }

    console.log("✅ Payment signature verified successfully");

    // Update Order Payment Status
    let order = await Order.findOneAndUpdate(
      { razorpay_order_id },
      {
        $set: {
          payment_status: "Paid",
          razorpay_payment_id,
          razorpay_signature,
          shipping_status: "PENDING", // Add shipping status tracking
          payment_verified_at: new Date()
        },
      },
      { new: true }
    ).populate("items").populate("user");

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    // Track stock updates for Items to avoid multiple queries
    const itemStockUpdates = new Map();

    // Decrease Stock for Each Item in ItemDetails and Aggregate for Item
    for (const entry of order.item_quantities) {
      const itemId = entry.item_id;
      const sku = entry.sku;
      const quantity = entry.quantity;

      // Fetch Item for the item (using merged model)
      const itemDetails = await Item.findOne({ _id: itemId });
      if (!itemDetails) {
        throw new Error(`Item not found for item ID: ${itemId}`);
      }

      // Find the size entry by SKU and update stock
      const sizeEntry = itemDetails.sizes.find(s => s.sku === sku);
      if (!sizeEntry) {
        throw new Error(`SKU ${sku} not found for item ID: ${itemId}`);
      }
      
      if (sizeEntry.stock < quantity) {
        throw new Error(
          `Insufficient stock for SKU ${sku} of item ID: ${itemId}. Available: ${sizeEntry.stock}, Requested: ${quantity}`
        );
      }
      
      sizeEntry.stock -= quantity;
      sizeEntry.quantity -= quantity;

      // Aggregate quantity for Item stock update
      if (itemStockUpdates.has(itemId.toString())) {
        itemStockUpdates.set(itemId.toString(), itemStockUpdates.get(itemId.toString()) + quantity);
      } else {
        itemStockUpdates.set(itemId.toString(), quantity);
      }

      await itemDetails.save();
    }

    // Update stock in Item model (if Item has a stock field)
    for (const [itemId, quantity] of itemStockUpdates) {
      const item = await Item.findById(itemId);
      if (!item) {
        throw new Error(`Item not found for ID: ${itemId}`);
      }
      if (item.stock !== undefined) {
        if (item.stock < quantity) {
          throw new Error(
            `Insufficient stock for item ID: ${itemId}. Available: ${item.stock}, Requested: ${quantity}`
          );
        }
        item.stock -= quantity;
        await item.save();
      }
    }

    // 🚀 IMMEDIATE RESPONSE - Payment verified successfully (1-2 seconds)
    res.json({
      success: true,
      message: "Payment verified successfully! Shipping processing in background.",
      order: {
        _id: order._id,
        razorpay_order_id: order.razorpay_order_id,
        razorpay_payment_id: order.razorpay_payment_id,
        total_price: order.total_price,
        payment_status: order.payment_status,
        shipping_status: "PENDING",
        created_at: order.created_at || new Date(),
        items: order.items,
        address: order.address
      }
    });

    // � AUTOMATIC SHIPROCKET ORDER CREATION
    // Process shipping ASYNCHRONOUSLY after successful payment verification
    console.log(`🚀 Initiating automatic Shiprocket order creation for order ${order._id}...`);
    console.log(`📍 Delivery Address: ${order.address.firstName} ${order.address.lastName}, ${order.address.city}, ${order.address.state} - ${order.address.pinCode}`);
    console.log(`📦 Items Count: ${order.items.length}, Total: ₹${order.total_price}`);
    
    processShippingAsync(order._id.toString()).catch(error => {
      console.error(`❌ Automatic Shiprocket order creation failed for order ${order._id}:`, {
        error: error.message,
        orderId: order._id,
        customerEmail: order.address?.email,
        customerPhone: order.address?.phoneNumber,
        totalAmount: order.total_price,
        itemsCount: order.items.length,
        timestamp: new Date().toISOString()
      });
      
      // Update order with shipping failure status for admin visibility
      Order.findByIdAndUpdate(order._id, {
        shipping_status: "FAILED",
        shipping_error: error.message,
        shipping_failed_at: new Date()
      }).catch(updateError => {
        console.error("Failed to update shipping error status:", updateError);
      });
    });

    console.log(`✅ Payment verified for order ${order._id} - Automatic Shiprocket processing initiated`);

  } catch (error) {
    console.error("Payment verification error:", error);

    // Handle stock refund if payment verification fails after stock deduction
    if (error.message.includes("Insufficient stock") && req.body.razorpay_payment_id) {
      try {
        const refund = await razorpay.payments.refund(req.body.razorpay_payment_id, {
          amount: order ? order.total_price * 100 : 0,
          speed: "optimum",
        });
        console.log("Refund initiated due to insufficient stock:", refund);
      } catch (refundError) {
        console.error("Refund failed:", refundError);
      }
    }

    res.status(500).json({ 
      success: false, 
      message: "Payment verification failed", 
      error: error.message 
    });
  }
};

// 🚚 Async Shipping Processing Function (runs in background)
async function processShippingAsync(orderId) {
  try {
    console.log(`🚚 Starting automatic Shiprocket order creation for order ${orderId}...`);
    
    // Get order details with populated items and user data
    const order = await Order.findById(orderId).populate("items").populate("user");
    if (!order) {
      throw new Error(`Order ${orderId} not found for shipping processing`);
    }

    console.log(`📋 Order Details: Customer: ${order.address.firstName} ${order.address.lastName}, Items: ${order.items.length}, Total: ₹${order.total_price}`);

    // Update shipping status to processing
    await Order.findByIdAndUpdate(orderId, {
      shipping_status: "PROCESSING",
      shipping_started_at: new Date()
    });

    console.log(`🔄 Order ${orderId} status updated to PROCESSING`);

    // Get Shiprocket API Token
    const token = await getShiprocketToken();
    if (!token) {
      throw new Error("Failed to authenticate with Shiprocket");
    }

    // Calculate shipping dimensions
    const totalWeight = Math.max(
      order.items.reduce((total, item) => total + (item.weight || 0.5), 0),
      0.5
    );
    const maxLength = Math.max(...order.items.map((item) => item.length ?? 0.5), 0.5);
    const maxBreadth = Math.max(...order.items.map((item) => item.breadth ?? 0.5), 0.5);
    const maxHeight = Math.max(...order.items.map((item) => item.height ?? 0.5), 0.5);

    // Create Order in Shiprocket
    console.log(`📦 Creating Shiprocket order for ${orderId}...`);
    const shiprocketResponse = await fetch(`${SHIPROCKET_API_BASE}/orders/create/adhoc`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        order_id: orderId,
        order_date: new Date().toISOString(),
        pickup_location: "warehouse",
        billing_customer_name: order.address.firstName || "Guest",
        billing_last_name: order.address.lastName || "N/A",
        billing_address: `${order.address.address}${order.address.apartment ? ', ' + order.address.apartment : ''}${order.address.landmark ? ', Near ' + order.address.landmark : ''}`,
        billing_city: order.address.city,
        billing_pincode: order.address.pinCode,
        billing_state: order.address.state,
        billing_country: order.address.country || "India",
        billing_email: order.address.email || order.user?.email || "customer@example.com",
        billing_phone: order.address.phoneNumber || order.user?.phNo || "9999999999",
        shipping_is_billing: true,
        payment_method: "Prepaid",
        sub_total: order.total_price,
        length: maxLength,
        breadth: maxBreadth,
        height: maxHeight,
        weight: totalWeight,
        order_items: order.item_quantities.map((entry) => {
          const item = order.items.find((i) => i._id.toString() === entry.item_id.toString());
          return {
            name: item ? (item.productName || item.name) : "Unknown Item",
            sku: entry.sku,
            units: entry.quantity,
            selling_price: item ? (item.salePrice || item.price || 0) : 0,
          };
        }),
      }),
    });

    const shiprocketData = await shiprocketResponse.json();
    console.log(`📋 Shiprocket response for order ${orderId}:`, shiprocketData);

    if (shiprocketData.status_code === 1) {
      // Update order with Shiprocket details
      await Order.findByIdAndUpdate(orderId, {
        shiprocket_shipment_id: shiprocketData.shipment_id,
        shiprocket_orderId: shiprocketData.order_id
      });

      // Generate AWB
      console.log(`🏷️  Generating AWB for shipment ${shiprocketData.shipment_id}...`);
      const awbResponse = await generateAWBWithCourier(shiprocketData.shipment_id, token);
      
      if (awbResponse.success && awbResponse.awbData && awbResponse.awbData.awb_code) {
        const awbData = awbResponse.awbData;
        
        // Update order with complete shipping details
        await Order.findByIdAndUpdate(orderId, {
          awb_code: awbData.awb_code,
          tracking_url: `https://shiprocket.co/tracking/${awbData.awb_code}`,
          courier_company_id: awbData.courier_company_id,
          courier_name: awbData.courier_name,
          courier_partner: awbData.courier_name, // Add courier partner for frontend display
          freight_charges: awbData.freight_charges,
          applied_weight: awbData.applied_weight,
          routing_code: awbData.routing_code,
          invoice_no: awbData.invoice_no,
          transporter_id: awbData.transporter_id,
          transporter_name: awbData.transporter_name,
          shipped_by: awbData.shipped_by || {},
          shipping_status: "SHIPPED",
          shipping_completed_at: new Date(),
          auto_assigned: true, // Mark as automatically assigned
          expected_delivery_date: awbData.estimated_delivery_date ? new Date(awbData.estimated_delivery_date) : null
        });

        console.log(`🎉 AUTOMATIC SHIPROCKET ORDER CREATION SUCCESSFUL!`);
        console.log(`📦 Order ${orderId} Details:`);
        console.log(`   • AWB Code: ${awbData.awb_code}`);
        console.log(`   • Courier: ${awbData.courier_name}`);
        console.log(`   • Customer: ${order.address.firstName} ${order.address.lastName}`);
        console.log(`   • Delivery: ${order.address.city}, ${order.address.state} - ${order.address.pinCode}`);
        console.log(`   • Tracking: https://shiprocket.co/tracking/${awbData.awb_code}`);
        console.log(`   • Expected Delivery: ${awbData.estimated_delivery_date || 'Not provided'}`);
        
        // TODO: Send shipping confirmation email/SMS to user
        // await sendShippingNotification(order.address.email, awbData.awb_code, awbData.courier_name);
        
      } else {
        console.error(`❌ AWB generation failed for order ${orderId}:`, awbResponse);
        await Order.findByIdAndUpdate(orderId, {
          shipping_status: "AWB_FAILED",
          shipping_error: "AWB generation failed: " + JSON.stringify(awbResponse.error),
          shipping_failed_at: new Date()
        });
      }
    } else {
      throw new Error(`Shiprocket order creation failed: ${JSON.stringify(shiprocketData)}`);
    }

  } catch (error) {
    console.error(`❌ Background shipping processing failed for order ${orderId}:`, error);
    
    // Update order with shipping failure
    await Order.findByIdAndUpdate(orderId, {
      shipping_status: "FAILED",
      shipping_error: error.message,
      shipping_failed_at: new Date()
    }).catch(updateError => {
      console.error("Failed to update shipping error status:", updateError);
    });
    
    throw error; // Re-throw for upstream error handling
  }
}

// 📊 Get Shipping Status (for frontend polling)
exports.getShippingStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid order ID" 
      });
    }

    const order = await Order.findById(orderId).select(
      'shipping_status shipping_error awb_code tracking_url courier_name shiprocket_orderId payment_status created_at shipping_started_at shipping_completed_at shipping_failed_at'
    );

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: "Order not found" 
      });
    }

    res.json({
      success: true,
      orderId: orderId,
      paymentStatus: order.payment_status,
      shippingStatus: order.shipping_status || "PENDING",
      shippingError: order.shipping_error || null,
      awbCode: order.awb_code || null,
      trackingUrl: order.tracking_url || null,
      courierName: order.courier_name || null,
      shiprocketOrderId: order.shiprocket_orderId || null,
      timestamps: {
        orderCreated: order.created_at,
        shippingStarted: order.shipping_started_at,
        shippingCompleted: order.shipping_completed_at,
        shippingFailed: order.shipping_failed_at
      }
    });

  } catch (error) {
    console.error("Get shipping status error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to get shipping status", 
      error: error.message 
    });
  }
};

// 🔄 Retry Failed Shipping (manual retry endpoint)
exports.retryShipping = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid order ID" 
      });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: "Order not found" 
      });
    }

    // Check if order payment is completed
    if (order.payment_status !== "Paid") {
      return res.status(400).json({ 
        success: false, 
        message: "Cannot retry shipping for unpaid order" 
      });
    }

    // Check if shipping is in a retry-able state
    const retryableStatuses = ["FAILED", "AWB_FAILED", "PENDING"];
    if (!retryableStatuses.includes(order.shipping_status)) {
      return res.status(400).json({ 
        success: false, 
        message: `Cannot retry shipping from status: ${order.shipping_status}` 
      });
    }

    // Reset shipping status and start retry
    await Order.findByIdAndUpdate(orderId, {
      shipping_status: "RETRYING",
      shipping_error: null,
      shipping_started_at: new Date()
    });

    // Process shipping asynchronously
    processShippingAsync(orderId).catch(error => {
      console.error(`❌ Shipping retry failed for order ${orderId}:`, error);
    });

    res.json({
      success: true,
      message: "Shipping retry initiated",
      orderId: orderId,
      status: "RETRYING"
    });

  } catch (error) {
    console.error("Retry shipping error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to retry shipping", 
      error: error.message 
    });
  }
};