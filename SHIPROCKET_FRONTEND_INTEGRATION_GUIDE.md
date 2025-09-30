# Shiprocket Frontend Integration Guide

## Overview
This guide provides complete frontend integration for Shiprocket real-time shipping tracking after successful payment. The backend handles payment verification automatically, and now the frontend needs to integrate order tracking and shipping status updates.

## Architecture Summary

### ✅ Backend (Already Implemented)
- **Payment Verification**: Automatically handled via Razorpay signature verification
- **Shiprocket Integration**: Creates shipping orders after successful payment
- **Order Management**: Stores tracking information and shipping status
- **Real-time Tracking**: Provides APIs for tracking updates

### 🎯 Frontend Integration Required
- **Order Status Tracking**: Display shipping status to users
- **Real-time Updates**: Show delivery progress and tracking information
- **User Experience**: Provide seamless order management interface

---

## API Endpoints Available

### 1. Order Management APIs

#### Get User Orders
```javascript
GET /api/orders/getAllByUser
Headers: {
  'Authorization': 'Bearer <jwt_token>',
  'Content-Type': 'application/json'
}
```

**Response Structure:**
```javascript
{
  "success": true,
  "orders": [
    {
      "_id": "order_id",
      "total_price": 1000,
      "payment_status": "Paid",
      "order_status": "Processing", // Pending, Processing, Shipped, Delivered, Cancelled
      "shipping_status": "Shipped", // Pending, Shipped, In Transit, Delivered, Cancelled
      "razorpay_order_id": "order_xyz123",
      "razorpay_payment_id": "pay_abc456",
      "address": {
        "firstName": "John",
        "lastName": "Doe",
        "address": "123 Main St",
        "city": "Mumbai",
        "state": "Maharashtra",
        "pinCode": "400001",
        "phoneNumber": "+919999999999"
      },
      "shiprocket_orderId": "SR123456",
      "shiprocket_shipment_id": "SP789012",
      "awb_code": "AWB345678901", // Air Waybill code for tracking
      "tracking_url": "https://shiprocket.co/tracking/AWB345678901",
      "courier_name": "Blue Dart",
      "courier_company_id": "24",
      "freight_charges": 50,
      "applied_weight": 0.5,
      "items": [...], // Populated item details
      "item_quantities": [
        {
          "item_id": "item123",
          "sku": "SKU001",
          "quantity": 2,
          "desiredSize": "M"
        }
      ],
      "created_at": "2025-09-30T10:30:00Z",
      "updated_at": "2025-09-30T11:00:00Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalOrders": 25
  }
}
```

#### Get Order Status Counts
```javascript
GET /api/orders/status-counts
Headers: {
  'Authorization': 'Bearer <jwt_token>'
}
```

**Response:**
```javascript
{
  "success": true,
  "statusCounts": {
    "pending": 2,
    "processing": 1,
    "shipped": 3,
    "delivered": 15,
    "cancelled": 1
  }
}
```

### 2. Real-time Tracking APIs

#### Get Shiprocket Tracking Data
```javascript
GET /api/orders/shiprocket/track/{awbCode}
```

**Example:**
```javascript
GET /api/orders/shiprocket/track/AWB345678901
```

**Response:**
```javascript
{
  "success": true,
  "data": {
    "tracking_data": {
      "track_status": "IN_TRANSIT",
      "shipment_status": "RTO-OFD",
      "track_url": "https://shiprocket.co/tracking/AWB345678901",
      "shipment_track": [
        {
          "id": 1234567,
          "awb_code": "AWB345678901",
          "courier_company_id": 24,
          "shipment_status": "PICKUP_COMPLETE",
          "shipped_date": "2025-09-30 14:30:00",
          "delivered_date": null,
          "current_timestamp": "2025-09-30 16:45:23",
          "delivered_to": "",
          "destination": "Mumbai",
          "consignee_name": "John Doe",
          "origin": "Delhi",
          "courier_agent_details": "",
          "edd": "2025-10-02" // Expected delivery date
        }
      ],
      "shipment_track_activities": [
        {
          "date": "2025-09-30 14:30:00",
          "status": "Shipment picked up",
          "activity": "PICKUP_COMPLETE",
          "location": "Delhi - DL"
        },
        {
          "date": "2025-09-30 16:00:00", 
          "status": "In transit to Mumbai",
          "activity": "IN_TRANSIT",
          "location": "Delhi Hub - DL"
        }
      ]
    }
  }
}
```

### 3. Order Action APIs

#### Cancel Order
```javascript
POST /api/orders/cancel/{order_id}
Body: {
  "reason": "Changed mind" // Optional
}
```

#### Create Return Order
```javascript
POST /api/orders/return
Headers: {
  'Authorization': 'Bearer <jwt_token>',
  'Content-Type': 'multipart/form-data'
}
Body: FormData {
  order_id: "order123",
  reason: "Defective product",
  images: [File1, File2, File3] // Optional, max 3 images
}
```

#### Create Exchange Order  
```javascript
POST /api/orders/exchange
Headers: {
  'Authorization': 'Bearer <jwt_token>',
  'Content-Type': 'multipart/form-data'
}
Body: FormData {
  order_id: "order123",
  reason: "Wrong size",
  exchange_item_id: "item456",
  new_size: "L",
  images: [File1, File2] // Optional
}
```

---

## Frontend Implementation Examples

### 1. React Native Order Tracking Component

```jsx
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, Linking } from 'react-native';

const OrderTrackingScreen = () => {
  const [orders, setOrders] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [trackingData, setTrackingData] = useState({});

  // Fetch user orders
  const fetchOrders = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await fetch('http://your-backend-url/api/orders/getAllByUser', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      if (data.success) {
        setOrders(data.orders);
        // Fetch tracking for shipped orders
        data.orders.forEach(order => {
          if (order.awb_code && order.shipping_status !== 'Delivered') {
            fetchTrackingData(order.awb_code);
          }
        });
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  // Fetch real-time tracking data
  const fetchTrackingData = async (awbCode) => {
    try {
      const response = await fetch(`http://your-backend-url/api/orders/shiprocket/track/${awbCode}`);
      const data = await response.json();
      
      if (data.success) {
        setTrackingData(prev => ({
          ...prev,
          [awbCode]: data.data.tracking_data
        }));
      }
    } catch (error) {
      console.error('Error fetching tracking:', error);
    }
  };

  // Open tracking URL
  const openTrackingUrl = (trackingUrl) => {
    if (trackingUrl) {
      Linking.openURL(trackingUrl);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return '#FFA500';
      case 'Processing': return '#1E90FF';
      case 'Shipped': return '#32CD32';
      case 'Delivered': return '#008000';
      case 'Cancelled': return '#FF6347';
      default: return '#888888';
    }
  };

  const renderOrderCard = (order) => {
    const tracking = trackingData[order.awb_code];
    
    return (
      <View key={order._id} style={styles.orderCard}>
        <View style={styles.orderHeader}>
          <Text style={styles.orderId}>Order #{order._id.slice(-8)}</Text>
          <Text style={[styles.status, { color: getStatusColor(order.shipping_status) }]}>
            {order.shipping_status}
          </Text>
        </View>
        
        <Text style={styles.totalPrice}>₹{order.total_price}</Text>
        <Text style={styles.orderDate}>
          {new Date(order.created_at).toLocaleDateString()}
        </Text>
        
        {order.awb_code && (
          <View style={styles.trackingSection}>
            <Text style={styles.awbCode}>AWB: {order.awb_code}</Text>
            <Text style={styles.courier}>Courier: {order.courier_name}</Text>
            
            {tracking && (
              <View style={styles.trackingInfo}>
                <Text style={styles.trackingStatus}>
                  Status: {tracking.track_status}
                </Text>
                {tracking.shipment_track?.[0]?.edd && (
                  <Text style={styles.edd}>
                    Expected Delivery: {tracking.shipment_track[0].edd}
                  </Text>
                )}
              </View>
            )}
            
            <TouchableOpacity
              style={styles.trackButton}
              onPress={() => openTrackingUrl(order.tracking_url)}
            >
              <Text style={styles.trackButtonText}>Track Package</Text>
            </TouchableOpacity>
          </View>
        )}
        
        <View style={styles.orderActions}>
          {order.shipping_status === 'Pending' && (
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => cancelOrder(order._id)}
            >
              <Text style={styles.cancelButtonText}>Cancel Order</Text>
            </TouchableOpacity>
          )}
          
          {order.shipping_status === 'Delivered' && (
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.returnButton}
                onPress={() => createReturn(order._id)}
              >
                <Text style={styles.returnButtonText}>Return</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.exchangeButton}
                onPress={() => createExchange(order._id)}
              >
                <Text style={styles.exchangeButtonText}>Exchange</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Text style={styles.title}>My Orders</Text>
      {orders.map(renderOrderCard)}
    </ScrollView>
  );
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20
  },
  orderCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold'
  },
  status: {
    fontSize: 14,
    fontWeight: '600'
  },
  totalPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32'
  },
  trackingSection: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 6
  },
  awbCode: {
    fontSize: 12,
    color: '#666'
  },
  courier: {
    fontSize: 12,
    color: '#666',
    marginTop: 2
  },
  trackingInfo: {
    marginTop: 8
  },
  trackingStatus: {
    fontSize: 14,
    fontWeight: '500'
  },
  edd: {
    fontSize: 12,
    color: '#28A745',
    marginTop: 2
  },
  trackButton: {
    backgroundColor: '#007AFF',
    padding: 10,
    borderRadius: 6,
    marginTop: 8,
    alignItems: 'center'
  },
  trackButtonText: {
    color: 'white',
    fontWeight: '600'
  },
  orderActions: {
    marginTop: 12
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  cancelButton: {
    backgroundColor: '#FF3B30',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center'
  },
  cancelButtonText: {
    color: 'white',
    fontWeight: '600'
  },
  returnButton: {
    backgroundColor: '#FF9500',
    padding: 10,
    borderRadius: 6,
    flex: 0.48,
    alignItems: 'center'
  },
  returnButtonText: {
    color: 'white',
    fontWeight: '600'
  },
  exchangeButton: {
    backgroundColor: '#34C759',
    padding: 10,
    borderRadius: 6,
    flex: 0.48,
    alignItems: 'center'
  },
  exchangeButtonText: {
    color: 'white',
    fontWeight: '600'
  }
};

export default OrderTrackingScreen;
```

### 2. Order Action Functions

```javascript
// Cancel Order
const cancelOrder = async (orderId) => {
  try {
    const response = await fetch(`http://your-backend-url/api/orders/cancel/${orderId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        reason: 'User requested cancellation'
      })
    });
    
    const data = await response.json();
    if (data.success) {
      Alert.alert('Success', 'Order cancelled successfully');
      fetchOrders(); // Refresh orders list
    } else {
      Alert.alert('Error', data.message || 'Failed to cancel order');
    }
  } catch (error) {
    console.error('Error cancelling order:', error);
    Alert.alert('Error', 'Failed to cancel order');
  }
};

// Create Return Order
const createReturn = async (orderId) => {
  try {
    const formData = new FormData();
    formData.append('order_id', orderId);
    formData.append('reason', 'Product defective');
    
    // Optional: Add images
    // formData.append('images', {
    //   uri: imageUri,
    //   type: 'image/jpeg',
    //   name: 'return_image.jpg'
    // });
    
    const token = await AsyncStorage.getItem('authToken');
    const response = await fetch('http://your-backend-url/api/orders/return', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      },
      body: formData
    });
    
    const data = await response.json();
    if (data.success) {
      Alert.alert('Success', 'Return request created successfully');
    } else {
      Alert.alert('Error', data.message || 'Failed to create return');
    }
  } catch (error) {
    console.error('Error creating return:', error);
    Alert.alert('Error', 'Failed to create return');
  }
};

// Create Exchange Order
const createExchange = async (orderId, newItemId, newSize) => {
  try {
    const formData = new FormData();
    formData.append('order_id', orderId);
    formData.append('reason', 'Wrong size');
    formData.append('exchange_item_id', newItemId);
    formData.append('new_size', newSize);
    
    const token = await AsyncStorage.getItem('authToken');
    const response = await fetch('http://your-backend-url/api/orders/exchange', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      },
      body: formData
    });
    
    const data = await response.json();
    if (data.success) {
      Alert.alert('Success', 'Exchange request created successfully');
    } else {
      Alert.alert('Error', data.message || 'Failed to create exchange');
    }
  } catch (error) {
    console.error('Error creating exchange:', error);
    Alert.alert('Error', 'Failed to create exchange');
  }
};
```

### 3. Real-time Updates with WebSocket (Optional Enhancement)

```javascript
// WebSocket connection for real-time order updates
import io from 'socket.io-client';

const useOrderUpdates = (userId) => {
  const [socket, setSocket] = useState(null);
  
  useEffect(() => {
    const newSocket = io('http://your-backend-url', {
      query: { userId }
    });
    
    newSocket.on('orderStatusUpdate', (data) => {
      // Update order status in real-time
      console.log('Order status updated:', data);
      // Refresh orders or update specific order
    });
    
    newSocket.on('trackingUpdate', (data) => {
      // Update tracking information
      console.log('Tracking updated:', data);
      setTrackingData(prev => ({
        ...prev,
        [data.awbCode]: data.trackingInfo
      }));
    });
    
    setSocket(newSocket);
    
    return () => {
      newSocket.close();
    };
  }, [userId]);
  
  return socket;
};
```

---

## Order Status Flow

### Status Progression
1. **Payment** → Razorpay processes payment
2. **Verification** → Backend verifies payment signature ✅
3. **Order Creation** → Backend creates Shiprocket order
4. **AWB Generation** → Backend generates Air Waybill code
5. **Tracking Active** → Real-time tracking available
6. **Status Updates** → Shipped → In Transit → Delivered

### Status Mapping
- **payment_status**: `Pending` → `Paid` → `Failed`
- **order_status**: `Pending` → `Processing` → `Shipped` → `Delivered` → `Cancelled`
- **shipping_status**: `Pending` → `Shipped` → `In Transit` → `Delivered` → `Cancelled`

---

## Error Handling

### Common Error Scenarios

```javascript
// API Error Handling
const handleApiError = (error, response) => {
  if (response?.status === 401) {
    // Token expired, redirect to login
    Navigation.navigate('Login');
    return;
  }
  
  if (response?.status === 404) {
    Alert.alert('Not Found', 'Order not found');
    return;
  }
  
  if (response?.status >= 500) {
    Alert.alert('Server Error', 'Please try again later');
    return;
  }
  
  // Handle network errors
  if (error.name === 'NetworkError') {
    Alert.alert('Network Error', 'Please check your internet connection');
    return;
  }
  
  Alert.alert('Error', 'Something went wrong');
};

// Retry mechanism for tracking updates
const fetchTrackingWithRetry = async (awbCode, maxRetries = 3) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(`/api/orders/shiprocket/track/${awbCode}`);
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
};
```

---

## Testing Checklist

### ✅ Integration Testing
- [ ] Fetch orders after successful payment
- [ ] Display correct order status and shipping status  
- [ ] Track packages using AWB codes
- [ ] Handle order cancellation
- [ ] Create return/exchange requests
- [ ] Handle network errors gracefully
- [ ] Refresh order data properly
- [ ] Open external tracking URLs

### ✅ User Experience Testing
- [ ] Loading states for API calls
- [ ] Error messages are user-friendly
- [ ] Refresh functionality works
- [ ] Status colors are intuitive
- [ ] Tracking information is clear
- [ ] Action buttons work correctly

---

## Security Considerations

### Authentication
- Always include JWT token in authorized requests
- Handle token expiration gracefully
- Validate tokens on backend for sensitive operations

### Data Privacy
- Don't log sensitive order information
- Sanitize user inputs for return/exchange reasons
- Validate file uploads for return/exchange images

---

## Performance Optimization

### API Optimization
- Implement pagination for large order lists
- Cache tracking data to reduce API calls
- Use pull-to-refresh instead of auto-refresh
- Debounce tracking requests

### UI Optimization
- Lazy load order details
- Use FlatList for large order lists
- Implement skeleton loading states
- Optimize image loading for return/exchange

---

## Conclusion

This integration provides complete order management and real-time shipping tracking after successful payment. The backend handles all payment verification automatically, so the frontend only needs to focus on displaying order information and providing a great user experience.

**Key Benefits:**
- ✅ Automatic payment verification (no frontend changes needed)
- ✅ Real-time shipping status updates
- ✅ Complete order management (cancel, return, exchange)
- ✅ Professional tracking interface
- ✅ Comprehensive error handling

**Next Steps:**
1. Implement the order tracking components
2. Test with real orders and payments
3. Add push notifications for status updates
4. Consider WebSocket integration for real-time updates
