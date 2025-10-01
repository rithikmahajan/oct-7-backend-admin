# 📦 Shiprocket Integration Documentation - Frontend Implementation Guide

## 🎯 Overview
This document provides comprehensive guidance for frontend developers to integrate Shiprocket shipping services with the YORA admin panel. The backend APIs are fully implemented and ready for frontend integration.

## 🏢 Account Information
- **Company**: YORA APPARELS PRIVATE LIMITED
- **Company ID**: 5783639
- **Email**: contact@yoraa.in
- **Contact**: +91-8770000084
- **Environment**: Production Ready

## 🚀 Available Backend APIs

### 1. Authentication & Token Management
The backend automatically handles Shiprocket authentication. No frontend action required.

### 2. Order Management APIs

#### Create Shiprocket Order
```http
POST /api/orders/create-shiprocket-order/:orderId
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "pickupLocationId": "7256830" // Optional, uses default if not provided
}
```

**Response:**
```json
{
  "success": true,
  "message": "Shiprocket order created successfully",
  "data": {
    "order_id": 12345,
    "shipment_id": 67890,
    "status": "NEW",
    "channel_order_id": "ORD_123456789",
    "awb": null // Will be null until AWB is generated
  }
}
```

#### Generate AWB (Air Waybill)
```http
POST /api/orders/generate-awb/:orderId
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "preferredCourier": "delhivery" // Optional
}
```

**Response:**
```json
{
  "success": true,
  "message": "AWB generated successfully",
  "data": {
    "awb_code": "AWB123456789",
    "courier_company_id": 12,
    "courier_name": "Delhivery",
    "tracking_url": "https://track.delhivery.com/AWB123456789",
    "expected_delivery_date": "2025-10-05",
    "shipment_id": 67890
  }
}
```

#### Track Shipment
```http
GET /api/orders/track-shipment/:orderId
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "success": true,
  "tracking_data": {
    "awb_code": "AWB123456789",
    "courier_name": "Delhivery",
    "current_status": "IN_TRANSIT",
    "shipment_track": [
      {
        "date": "2025-10-01",
        "activity": "Shipment picked up",
        "location": "Mumbai"
      },
      {
        "date": "2025-10-02",
        "activity": "In transit",
        "location": "Delhi"
      }
    ],
    "expected_delivery": "2025-10-05"
  }
}
```

### 3. Return Management APIs

#### Create Return Request
```http
POST /api/orders/create-return/:orderId
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "returnItems": [
    {
      "item_id": "item_123",
      "quantity": 1,
      "reason": "Size issue"
    }
  ],
  "pickupAddress": {
    "firstName": "John Doe",
    "address": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pinCode": "400001",
    "phoneNumber": "9876543210"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Return created successfully",
  "data": {
    "return_order_id": "R_ORD_123_456",
    "shipment_id": 78901,
    "status": "RETURN_INITIATED"
  }
}
```

#### Process Return AWB
```http
POST /api/orders/process-return-awb/:orderId
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Response:**
```json
{
  "success": true,
  "message": "Return AWB generated successfully",
  "data": {
    "return_awb": "RET123456789",
    "pickup_scheduled_date": "2025-10-03",
    "tracking_url": "https://track.delhivery.com/RET123456789"
  }
}
```

### 4. Exchange Management APIs

#### Create Exchange Request
```http
POST /api/orders/create-exchange/:orderId
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "exchangeItems": [
    {
      "return_item_id": "item_123",
      "return_quantity": 1,
      "new_item_id": "item_456",
      "new_quantity": 1
    }
  ],
  "reason": "Size exchange"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Exchange created successfully",
  "data": {
    "exchange_order_id": "EX_ORD_123_789",
    "return_shipment_id": 11111,
    "new_shipment_id": 22222,
    "status": "EXCHANGE_INITIATED"
  }
}
```

### 5. Utility APIs

#### Check Serviceability
```http
POST /api/orders/check-serviceability
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "pickupPincode": "400001",
  "deliveryPincode": "110001",
  "weight": 0.5
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "available_couriers": [
      {
        "courier_company_id": 12,
        "courier_name": "Delhivery",
        "freight_charge": 45.5,
        "cod_charges": 0,
        "estimated_delivery_days": "2-3"
      }
    ]
  }
}
```

## 🎨 Frontend UI Components

### 1. Order Actions Panel

```jsx
// Order Actions Component
const OrderActions = ({ order }) => {
  const [loading, setLoading] = useState({});
  
  const handleCreateShipment = async () => {
    setLoading(prev => ({ ...prev, shipment: true }));
    try {
      const response = await fetch(`/api/orders/create-shiprocket-order/${order._id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const result = await response.json();
      
      if (result.success) {
        showSuccess('Shipment created successfully!');
        // Refresh order data
      }
    } catch (error) {
      showError('Failed to create shipment');
    } finally {
      setLoading(prev => ({ ...prev, shipment: false }));
    }
  };

  const handleGenerateAWB = async () => {
    setLoading(prev => ({ ...prev, awb: true }));
    try {
      const response = await fetch(`/api/orders/generate-awb/${order._id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const result = await response.json();
      
      if (result.success) {
        showSuccess(`AWB Generated: ${result.data.awb_code}`);
      }
    } catch (error) {
      showError('Failed to generate AWB');
    } finally {
      setLoading(prev => ({ ...prev, awb: false }));
    }
  };

  return (
    <div className="space-y-2">
      <button
        onClick={handleCreateShipment}
        disabled={loading.shipment || order.shiprocketOrderId}
        className="btn btn-primary"
      >
        {loading.shipment ? 'Creating...' : 'Create Shipment'}
      </button>
      
      <button
        onClick={handleGenerateAWB}
        disabled={loading.awb || !order.shiprocketOrderId || order.awbNumber}
        className="btn btn-secondary"
      >
        {loading.awb ? 'Generating...' : 'Generate AWB'}
      </button>
    </div>
  );
};
```

### 2. Tracking Component

```jsx
// Shipment Tracking Component
const ShipmentTracking = ({ orderId, awbNumber }) => {
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchTrackingData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/orders/track-shipment/${orderId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      
      if (result.success) {
        setTrackingData(result.tracking_data);
      }
    } catch (error) {
      console.error('Failed to fetch tracking data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (awbNumber) {
      fetchTrackingData();
    }
  }, [awbNumber]);

  if (!awbNumber) return <div>No tracking available</div>;

  return (
    <div className="tracking-container">
      <div className="tracking-header">
        <h3>Tracking: {awbNumber}</h3>
        <button onClick={fetchTrackingData} disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
      
      {trackingData && (
        <div className="tracking-timeline">
          {trackingData.shipment_track.map((event, index) => (
            <div key={index} className="tracking-event">
              <div className="event-date">{event.date}</div>
              <div className="event-activity">{event.activity}</div>
              <div className="event-location">{event.location}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
```

### 3. Return/Exchange Component

```jsx
// Return Management Component
const ReturnManager = ({ order }) => {
  const [returnItems, setReturnItems] = useState([]);
  const [returnReason, setReturnReason] = useState('');

  const handleCreateReturn = async () => {
    try {
      const response = await fetch(`/api/orders/create-return/${order._id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          returnItems: returnItems.map(item => ({
            item_id: item.id,
            quantity: item.quantity,
            reason: returnReason
          })),
          pickupAddress: order.address
        })
      });
      
      const result = await response.json();
      if (result.success) {
        showSuccess('Return request created successfully!');
      }
    } catch (error) {
      showError('Failed to create return request');
    }
  };

  return (
    <div className="return-manager">
      <h3>Create Return</h3>
      
      <div className="item-selection">
        {order.items.map(item => (
          <div key={item._id} className="item-checkbox">
            <input
              type="checkbox"
              onChange={(e) => {
                if (e.target.checked) {
                  setReturnItems([...returnItems, { id: item._id, quantity: 1 }]);
                } else {
                  setReturnItems(returnItems.filter(ri => ri.id !== item._id));
                }
              }}
            />
            <span>{item.name}</span>
          </div>
        ))}
      </div>
      
      <select 
        value={returnReason} 
        onChange={(e) => setReturnReason(e.target.value)}
        className="reason-select"
      >
        <option value="">Select Reason</option>
        <option value="Size issue">Size issue</option>
        <option value="Defective product">Defective product</option>
        <option value="Wrong item">Wrong item</option>
        <option value="Not satisfied">Not satisfied</option>
      </select>
      
      <button 
        onClick={handleCreateReturn}
        disabled={returnItems.length === 0 || !returnReason}
        className="btn btn-primary"
      >
        Create Return
      </button>
    </div>
  );
};
```

## 📱 Status Indicators

### Order Status Flow
```
NEW → PROCESSING → SHIPPED → IN_TRANSIT → DELIVERED
                ↓
            CANCELLED / RETURNED
```

### Status Colors & Icons
```jsx
const getStatusConfig = (status) => {
  const configs = {
    'NEW': { color: 'blue', icon: '📦', label: 'New Order' },
    'PROCESSING': { color: 'yellow', icon: '⚙️', label: 'Processing' },
    'SHIPPED': { color: 'purple', icon: '🚚', label: 'Shipped' },
    'IN_TRANSIT': { color: 'orange', icon: '📍', label: 'In Transit' },
    'DELIVERED': { color: 'green', icon: '✅', label: 'Delivered' },
    'CANCELLED': { color: 'red', icon: '❌', label: 'Cancelled' },
    'RETURNED': { color: 'gray', icon: '↩️', label: 'Returned' }
  };
  return configs[status] || configs['NEW'];
};
```

## 🔔 Notifications & Alerts

### Success Messages
- ✅ "Shipment created successfully!"
- ✅ "AWB generated: {awb_number}"
- ✅ "Return request processed"

### Error Handling
- ❌ "Failed to create shipment - Check wallet balance"
- ❌ "AWB generation failed - Contact support"
- ❌ "Service not available for this pincode"

### Loading States
- 🔄 "Creating shipment..."
- 🔄 "Generating AWB..."
- 🔄 "Processing return..."

## 🎯 Integration Checklist

### Phase 1: Basic Integration
- [ ] Order actions panel (Create shipment, Generate AWB)
- [ ] Display AWB number and tracking URL
- [ ] Basic order status updates
- [ ] Error handling and notifications

### Phase 2: Advanced Features
- [ ] Shipment tracking timeline
- [ ] Return management interface
- [ ] Exchange request handling
- [ ] Bulk operations for multiple orders

### Phase 3: Analytics & Reporting
- [ ] Shipping cost analytics
- [ ] Delivery performance metrics
- [ ] Return rate analysis
- [ ] Courier performance comparison

## 🛠️ Testing Guide

### Test Scenarios
1. **Create Shipment**: Test with valid order ID
2. **Generate AWB**: Ensure shipment exists before AWB generation
3. **Track Shipment**: Verify tracking data display
4. **Create Return**: Test with different return reasons
5. **Error Handling**: Test with invalid order IDs

### Test Data
```javascript
// Sample order for testing
const testOrder = {
  _id: "60f1b2c3d4e5f6789012345a",
  orderNumber: "ORD_123456789",
  shiprocketOrderId: null, // Will be populated after shipment creation
  awbNumber: null, // Will be populated after AWB generation
  trackingUrl: null,
  items: [
    {
      _id: "60f1b2c3d4e5f6789012345b",
      name: "Cotton T-Shirt",
      sku: "TSHIRT_001",
      price: 599
    }
  ]
};
```

## 🚨 Important Notes

1. **Wallet Balance**: Ensure Shiprocket wallet has sufficient balance before creating shipments
2. **Pincode Validation**: Always validate pickup and delivery pincodes
3. **AWB Generation**: Can only be done after successful shipment creation
4. **Error Handling**: Implement comprehensive error handling for all API calls
5. **Rate Limiting**: Be mindful of Shiprocket API rate limits

## 📞 Support & Troubleshooting

### Common Issues
- **Authentication Failed**: Check email/password in backend config
- **Insufficient Balance**: Add funds to Shiprocket wallet
- **Pincode Not Serviceable**: Check with different courier partners
- **AWB Generation Failed**: Verify shipment status and courier availability

### Backend Configuration
All Shiprocket credentials are configured in:
- `/src/controllers/paymentController/paymentController.js`
- `/src/controllers/paymentController/OrderController.js`

**Environment Variables:**
```bash
SELLER_PICKUP_LOCATION_ID=7256830
SELLER_SHIPPING_LOCATION_ID=7256830
SHIPROCKET_CHANNEL_ID=6355414
```

## 🎉 Ready for Implementation!

The backend is fully configured and all APIs are tested. The frontend team can now proceed with UI implementation using this documentation as a guide. For any technical questions or support, please refer to the backend team.

---
*Last Updated: October 1, 2025*
*Version: 1.0*
