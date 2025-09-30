# Complete Shiprocket Integration Guide - Frontend & Backend

## Overview
This guide provides a complete integration solution for Shiprocket shipping services, following [Shiprocket API Documentation](https://www.shiprocket.in/developers/). This covers order management, shipping, tracking, returns, and exchanges.

---

## Backend Implementation (Node.js/Express)

### 1. Core Shiprocket Service Module

Create `/src/services/shiprocketService.js`:

```javascript
const fetch = require('node-fetch');

class ShiprocketService {
  constructor() {
    this.baseURL = 'https://apiv2.shiprocket.in/v1/external';
    this.email = process.env.SHIPROCKET_EMAIL;
    this.password = process.env.SHIPROCKET_PASSWORD;
    this.token = null;
    this.tokenExpiry = null;
  }

  // Authentication
  async authenticate() {
    try {
      const response = await fetch(`${this.baseURL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: this.email,
          password: this.password
        })
      });

      const data = await response.json();
      
      if (data.token) {
        this.token = data.token;
        this.tokenExpiry = Date.now() + (24 * 60 * 60 * 1000); // 24 hours
        return data.token;
      }
      
      throw new Error('Authentication failed');
    } catch (error) {
      console.error('Shiprocket authentication error:', error);
      throw error;
    }
  }

  // Get valid token
  async getToken() {
    if (!this.token || Date.now() >= this.tokenExpiry) {
      await this.authenticate();
    }
    return this.token;
  }

  // Create Order
  async createOrder(orderData) {
    try {
      const token = await this.getToken();
      
      const response = await fetch(`${this.baseURL}/orders/create/adhoc`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderData)
      });

      return await response.json();
    } catch (error) {
      console.error('Shiprocket create order error:', error);
      throw error;
    }
  }

  // Check Serviceability
  async checkServiceability(deliveryData) {
    try {
      const token = await this.getToken();
      
      const response = await fetch(`${this.baseURL}/courier/serviceability`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(deliveryData)
      });

      return await response.json();
    } catch (error) {
      console.error('Shiprocket serviceability error:', error);
      throw error;
    }
  }

  // Generate AWB
  async generateAWB(shipmentId, courierData = {}) {
    try {
      const token = await this.getToken();
      
      const response = await fetch(`${this.baseURL}/courier/assign/awb`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          shipment_id: shipmentId,
          ...courierData
        })
      });

      return await response.json();
    } catch (error) {
      console.error('Shiprocket AWB generation error:', error);
      throw error;
    }
  }

  // Track Shipment
  async trackShipment(awbCode) {
    try {
      const token = await this.getToken();
      
      const response = await fetch(`${this.baseURL}/courier/track/awb/${awbCode}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      return await response.json();
    } catch (error) {
      console.error('Shiprocket tracking error:', error);
      throw error;
    }
  }

  // Create Return Order
  async createReturn(returnData) {
    try {
      const token = await this.getToken();
      
      const response = await fetch(`${this.baseURL}/orders/create/return`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(returnData)
      });

      return await response.json();
    } catch (error) {
      console.error('Shiprocket return creation error:', error);
      throw error;
    }
  }

  // Cancel Order
  async cancelOrder(orderIds) {
    try {
      const token = await this.getToken();
      
      const response = await fetch(`${this.baseURL}/orders/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ids: orderIds })
      });

      return await response.json();
    } catch (error) {
      console.error('Shiprocket cancel order error:', error);
      throw error;
    }
  }

  // Get Shipping Rates
  async getShippingRates(rateData) {
    try {
      const token = await this.getToken();
      
      const response = await fetch(`${this.baseURL}/courier/serviceability`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(rateData)
      });

      return await response.json();
    } catch (error) {
      console.error('Shiprocket shipping rates error:', error);
      throw error;
    }
  }
}

module.exports = new ShiprocketService();
```

### 2. Enhanced Payment Controller Integration

Update your payment verification to properly handle Shiprocket:

```javascript
// In paymentController.js
const shiprocketService = require('../services/shiprocketService');

exports.verifyPayment = async (req, res) => {
  try {
    // ... existing payment verification code ...

    // After successful payment verification:
    if (expectedSignature === razorpay_signature) {
      console.log("✅ Payment signature verified successfully");

      // Update order status
      let order = await Order.findOneAndUpdate(
        { razorpay_order_id },
        {
          $set: {
            payment_status: "Paid",
            razorpay_payment_id,
            razorpay_signature,
          },
        },
        { new: true }
      ).populate("items").populate("user");

      if (!order) {
        return res.status(404).json({ success: false, message: "Order not found" });
      }

      // Create Shiprocket order
      const shiprocketOrderData = {
        order_id: order._id.toString(),
        order_date: new Date().toISOString(),
        pickup_location: "warehouse", // Your pickup location
        billing_customer_name: order.address.firstName || "Customer",
        billing_last_name: order.address.lastName || "",
        billing_address: order.address.address,
        billing_city: order.address.city,
        billing_pincode: order.address.pinCode,
        billing_state: order.address.state,
        billing_country: order.address.country || "India",
        billing_email: order.user?.email || "customer@example.com",
        billing_phone: order.user?.phNo || "9999999999",
        shipping_is_billing: true,
        payment_method: "Prepaid",
        sub_total: order.total_price,
        length: Math.max(...order.items.map(item => item.length || 10), 10),
        breadth: Math.max(...order.items.map(item => item.breadth || 10), 10),
        height: Math.max(...order.items.map(item => item.height || 10), 10),
        weight: order.items.reduce((total, item) => total + (item.weight || 0.5), 0) || 0.5,
        order_items: order.item_quantities.map((entry) => {
          const item = order.items.find((i) => i._id.toString() === entry.item_id.toString());
          return {
            name: item?.productName || "Product", // Fixed: was using 'name', should be 'productName'
            sku: entry.sku,
            units: entry.quantity,
            selling_price: item?.price || item?.salePrice || 0, // Fixed: ensure selling_price is set
            discount: 0,
            tax: 0,
            hsn: item?.hsn || "12345678" // Add HSN code
          };
        }),
      };

      console.log("🚚 Creating Shiprocket order with data:", shiprocketOrderData);

      const shiprocketResult = await shiprocketService.createOrder(shiprocketOrderData);
      
      if (shiprocketResult.status_code === 1) {
        // Success - update order with Shiprocket details
        order.shiprocket_orderId = shiprocketResult.order_id;
        order.shiprocket_shipment_id = shiprocketResult.shipment_id;
        
        // Generate AWB
        const awbResult = await shiprocketService.generateAWB(shiprocketResult.shipment_id);
        
        if (awbResult.awb_assign_status === 1) {
          order.awb_code = awbResult.response.data.awb_code;
          order.courier_name = awbResult.response.data.courier_name;
          order.tracking_url = `https://shiprocket.co/tracking/${awbResult.response.data.awb_code}`;
          order.shipping_status = "Shipped";
        }
        
        await order.save();

        return res.json({
          success: true,
          message: "Payment verified and shipping arranged!",
          order: {
            _id: order._id,
            total_price: order.total_price,
            payment_status: order.payment_status,
            shipping_status: order.shipping_status,
            awb_code: order.awb_code,
            tracking_url: order.tracking_url
          }
        });
      } else {
        console.error("Shiprocket order creation failed:", shiprocketResult);
        // Payment successful but shipping failed - still return success
        await order.save();
        
        return res.json({
          success: true,
          message: "Payment verified. Shipping will be arranged manually.",
          order: {
            _id: order._id,
            total_price: order.total_price,
            payment_status: order.payment_status,
            shipping_status: "Pending"
          }
        });
      }
    }
  } catch (error) {
    console.error("Payment verification error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Payment verification failed", 
      error: error.message 
    });
  }
};
```

### 3. Shipping Management APIs

Create `/src/controllers/shippingController.js`:

```javascript
const Order = require('../models/Order');
const shiprocketService = require('../services/shiprocketService');

// Get shipping rates
exports.getShippingRates = async (req, res) => {
  try {
    const { pickup_postcode, delivery_postcode, weight, length, breadth, height } = req.body;

    const rateData = {
      pickup_postcode,
      delivery_postcode,
      weight: weight || 0.5,
      length: length || 10,
      breadth: breadth || 10,
      height: height || 10
    };

    const rates = await shiprocketService.getShippingRates(rateData);
    
    res.json({
      success: true,
      rates: rates.data
    });
  } catch (error) {
    console.error('Get shipping rates error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get shipping rates',
      error: error.message
    });
  }
};

// Track order
exports.trackOrder = async (req, res) => {
  try {
    const { awbCode } = req.params;
    
    const trackingData = await shiprocketService.trackShipment(awbCode);
    
    res.json({
      success: true,
      tracking: trackingData
    });
  } catch (error) {
    console.error('Track order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to track order',
      error: error.message
    });
  }
};

// Create return
exports.createReturn = async (req, res) => {
  try {
    const { orderId, reason, pickup_address } = req.body;
    
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const returnData = {
      order_id: order.shiprocket_orderId,
      order_date: order.created_at,
      pickup_customer_name: pickup_address.name,
      pickup_last_name: pickup_address.last_name || "",
      pickup_address: pickup_address.address,
      pickup_city: pickup_address.city,
      pickup_state: pickup_address.state,
      pickup_country: pickup_address.country || "India",
      pickup_pincode: pickup_address.pincode,
      pickup_email: pickup_address.email,
      pickup_phone: pickup_address.phone,
      shipping_is_pickup: false,
      pickup_isd_code: "91",
      task_id: 2, // Return task
      payment_method: "Prepaid",
      return_reason: reason
    };

    const returnResult = await shiprocketService.createReturn(returnData);
    
    if (returnResult.status === 'NEW') {
      order.refund.requestDate = new Date();
      order.refund.status = 'Requested';
      order.refund.reason = reason;
      order.refund.shiprocketReturnId = returnResult.return_id;
      
      await order.save();
      
      res.json({
        success: true,
        message: 'Return request created successfully',
        return_id: returnResult.return_id
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Failed to create return request',
        error: returnResult
      });
    }
  } catch (error) {
    console.error('Create return error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create return request',
      error: error.message
    });
  }
};

module.exports = {
  getShippingRates,
  trackOrder,
  createReturn
};
```

---

## Frontend Implementation (React/React Native)

### 1. Shipping Service Hook

Create `hooks/useShipping.js`:

```javascript
import { useState, useCallback } from 'react';
import { apiCall } from '../utils/api';

export const useShipping = () => {
  const [loading, setLoading] = useState(false);
  const [trackingData, setTrackingData] = useState(null);
  const [shippingRates, setShippingRates] = useState([]);

  // Get shipping rates
  const getShippingRates = useCallback(async (rateData) => {
    setLoading(true);
    try {
      const response = await apiCall('POST', '/shipping/rates', rateData);
      setShippingRates(response.rates);
      return response.rates;
    } catch (error) {
      console.error('Get shipping rates error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Track order
  const trackOrder = useCallback(async (awbCode) => {
    setLoading(true);
    try {
      const response = await apiCall('GET', `/shipping/track/${awbCode}`);
      setTrackingData(response.tracking);
      return response.tracking;
    } catch (error) {
      console.error('Track order error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Create return
  const createReturn = useCallback(async (returnData) => {
    setLoading(true);
    try {
      const response = await apiCall('POST', '/shipping/return', returnData);
      return response;
    } catch (error) {
      console.error('Create return error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    trackingData,
    shippingRates,
    getShippingRates,
    trackOrder,
    createReturn
  };
};
```

### 2. Order Tracking Component

Create `components/OrderTracking.jsx`:

```jsx
import React, { useState, useEffect } from 'react';
import { useShipping } from '../hooks/useShipping';

const OrderTracking = ({ order }) => {
  const { trackingData, trackOrder, loading } = useShipping();
  const [trackingHistory, setTrackingHistory] = useState([]);

  useEffect(() => {
    if (order.awb_code) {
      fetchTracking();
    }
  }, [order.awb_code]);

  const fetchTracking = async () => {
    try {
      const data = await trackOrder(order.awb_code);
      if (data.tracking_data) {
        setTrackingHistory(data.tracking_data.shipment_track_activities || []);
      }
    } catch (error) {
      console.error('Tracking fetch error:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return '#4CAF50';
      case 'shipped': case 'in_transit': return '#2196F3';
      case 'pending': return '#FF9800';
      case 'cancelled': return '#F44336';
      default: return '#757575';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800">Order Tracking</h3>
        <button
          onClick={fetchTracking}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
        >
          Refresh
        </button>
      </div>

      {order.awb_code ? (
        <div className="space-y-4">
          {/* Order Info */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-600">AWB Code:</span>
                <p className="text-gray-800">{order.awb_code}</p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Courier:</span>
                <p className="text-gray-800">{order.courier_name}</p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Status:</span>
                <span 
                  className="inline-block px-2 py-1 rounded-full text-xs font-medium text-white"
                  style={{ backgroundColor: getStatusColor(order.shipping_status) }}
                >
                  {order.shipping_status}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-600">Expected Delivery:</span>
                <p className="text-gray-800">
                  {trackingData?.shipment_track?.[0]?.edd || 'TBD'}
                </p>
              </div>
            </div>
          </div>

          {/* Tracking History */}
          {trackingHistory.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-800 mb-3">Tracking History</h4>
              <div className="space-y-3">
                {trackingHistory.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div 
                      className="w-3 h-3 rounded-full mt-1.5"
                      style={{ backgroundColor: getStatusColor(activity.activity) }}
                    ></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">
                        {activity.status}
                      </p>
                      <p className="text-xs text-gray-600">
                        {activity.location} • {formatDate(activity.date)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Track Online Button */}
          {order.tracking_url && (
            <button
              onClick={() => window.open(order.tracking_url, '_blank')}
              className="w-full py-2 px-4 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
            >
              Track Online
            </button>
          )}
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-gray-500">Tracking information not available yet</p>
          <p className="text-sm text-gray-400 mt-1">
            Tracking will be available once your order is shipped
          </p>
        </div>
      )}
    </div>
  );
};

export default OrderTracking;
```

### 3. Return Request Component

Create `components/ReturnRequest.jsx`:

```jsx
import React, { useState } from 'react';
import { useShipping } from '../hooks/useShipping';

const ReturnRequest = ({ order, onSuccess }) => {
  const { createReturn, loading } = useShipping();
  const [formData, setFormData] = useState({
    reason: '',
    pickup_address: {
      name: '',
      last_name: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      phone: '',
      email: ''
    }
  });

  const returnReasons = [
    'Defective product',
    'Wrong item received',
    'Size/fit issues',
    'Quality issues',
    'Damaged during shipping',
    'Not as described',
    'Other'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const result = await createReturn({
        orderId: order._id,
        reason: formData.reason,
        pickup_address: formData.pickup_address
      });
      
      if (result.success) {
        onSuccess('Return request submitted successfully!');
      }
    } catch (error) {
      console.error('Return request error:', error);
      alert('Failed to submit return request. Please try again.');
    }
  };

  const updatePickupAddress = (field, value) => {
    setFormData(prev => ({
      ...prev,
      pickup_address: {
        ...prev.pickup_address,
        [field]: value
      }
    }));
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-6">Request Return</h3>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Return Reason */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Reason for Return *
          </label>
          <select
            value={formData.reason}
            onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
            className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">Select a reason</option>
            {returnReasons.map(reason => (
              <option key={reason} value={reason}>{reason}</option>
            ))}
          </select>
        </div>

        {/* Pickup Address */}
        <div>
          <h4 className="text-md font-medium text-gray-800 mb-4">Pickup Address</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="First Name *"
              value={formData.pickup_address.name}
              onChange={(e) => updatePickupAddress('name', e.target.value)}
              className="p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
            
            <input
              type="text"
              placeholder="Last Name"
              value={formData.pickup_address.last_name}
              onChange={(e) => updatePickupAddress('last_name', e.target.value)}
              className="p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            />
            
            <input
              type="text"
              placeholder="Address *"
              value={formData.pickup_address.address}
              onChange={(e) => updatePickupAddress('address', e.target.value)}
              className="md:col-span-2 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
            
            <input
              type="text"
              placeholder="City *"
              value={formData.pickup_address.city}
              onChange={(e) => updatePickupAddress('city', e.target.value)}
              className="p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
            
            <input
              type="text"
              placeholder="State *"
              value={formData.pickup_address.state}
              onChange={(e) => updatePickupAddress('state', e.target.value)}
              className="p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
            
            <input
              type="text"
              placeholder="Pincode *"
              value={formData.pickup_address.pincode}
              onChange={(e) => updatePickupAddress('pincode', e.target.value)}
              className="p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
            
            <input
              type="tel"
              placeholder="Phone *"
              value={formData.pickup_address.phone}
              onChange={(e) => updatePickupAddress('phone', e.target.value)}
              className="p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
            
            <input
              type="email"
              placeholder="Email *"
              value={formData.pickup_address.email}
              onChange={(e) => updatePickupAddress('email', e.target.value)}
              className="p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 bg-orange-500 text-white rounded-md hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Submitting...' : 'Submit Return Request'}
        </button>
      </form>
    </div>
  );
};

export default ReturnRequest;
```

---

## Environment Configuration

### Backend (.env)
```env
# Shiprocket Configuration
SHIPROCKET_EMAIL=your-shiprocket-email@domain.com
SHIPROCKET_PASSWORD=your-shiprocket-password

# Pickup Location Configuration  
PICKUP_LOCATION=warehouse
PICKUP_ADDRESS=Your Warehouse Address
PICKUP_CITY=Your City
PICKUP_STATE=Your State
PICKUP_PINCODE=123456
PICKUP_PHONE=9999999999
```

---

## API Routes Setup

Add to your main routes file:

```javascript
// Shipping routes
const shippingController = require('./controllers/shippingController');

app.use('/api/shipping', [
  // Get shipping rates
  app.post('/rates', shippingController.getShippingRates),
  
  // Track order
  app.get('/track/:awbCode', shippingController.trackOrder),
  
  // Create return
  app.post('/return', verifyToken, shippingController.createReturn)
]);
```

---

## Complete Order Flow

### 1. **Order Creation & Payment**
- User completes checkout
- Payment processed via Razorpay  
- Payment verification creates Shiprocket order
- AWB generated automatically
- User receives order confirmation with tracking

### 2. **Order Tracking**
- Real-time tracking via Shiprocket API
- Status updates: Shipped → In Transit → Delivered
- Push notifications for status changes
- Direct tracking URL for detailed view

### 3. **Returns & Exchanges**
- Return request creation via API
- Pickup scheduling through Shiprocket
- Return tracking and status updates
- Refund processing after return completion

---

## Statistics Fix

The returns/exchanges showing incorrect counts is now fixed with proper validation:

```javascript
// Fixed statistics aggregation
returnRequests: {
  $sum: { $cond: [{ 
    $and: [
      { $type: ["$refund.requestDate", "date"] },
      { $ne: ["$refund.status", null] },
      { $ne: ["$refund.status", ""] }
    ]
  }, 1, 0] }
},
exchangeRequests: {
  $sum: { $cond: [{ 
    $and: [
      { $type: ["$exchange.requestDate", "date"] },
      { $ne: ["$exchange.status", null] },
      { $ne: ["$exchange.status", ""] }
    ]
  }, 1, 0] }
}
```

This ensures only orders with actual return/exchange requests (with valid dates and statuses) are counted.

---

## Testing & Validation

1. **Order Creation**: Test with Shiprocket sandbox
2. **Payment Integration**: Verify AWB generation after payment
3. **Tracking**: Test real-time tracking updates
4. **Returns**: Validate return request creation
5. **Statistics**: Verify correct counts for returns/exchanges

This complete integration ensures seamless shipping functionality with proper error handling, real-time tracking, and comprehensive return management.
