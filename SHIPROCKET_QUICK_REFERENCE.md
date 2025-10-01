# 🚀 Shiprocket API Quick Reference - Frontend Team

## 📋 Quick API Endpoints

### Authentication
All endpoints require: `Authorization: Bearer <admin_token>`

### 🔥 Primary APIs

| Action | Method | Endpoint | Description |
|--------|--------|----------|-------------|
| Create Shipment | `POST` | `/api/orders/create-shiprocket-order/:orderId` | Creates shipment in Shiprocket |
| Generate AWB | `POST` | `/api/orders/generate-awb/:orderId` | Generates Air Waybill |
| Track Shipment | `GET` | `/api/orders/track-shipment/:orderId` | Get tracking information |
| Create Return | `POST` | `/api/orders/create-return/:orderId` | Initiate return process |
| Process Return AWB | `POST` | `/api/orders/process-return-awb/:orderId` | Generate return AWB |
| Create Exchange | `POST` | `/api/orders/create-exchange/:orderId` | Create item exchange |
| Check Serviceability | `POST` | `/api/orders/check-serviceability` | Check delivery availability |

## 🎯 Button Actions for UI

### Order Management Panel
```javascript
// 1. Create Shipment Button
const createShipment = async (orderId) => {
  const response = await fetch(`/api/orders/create-shiprocket-order/${orderId}`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return response.json();
};

// 2. Generate AWB Button  
const generateAWB = async (orderId) => {
  const response = await fetch(`/api/orders/generate-awb/${orderId}`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return response.json();
};

// 3. Track Shipment Button
const trackShipment = async (orderId) => {
  const response = await fetch(`/api/orders/track-shipment/${orderId}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return response.json();
};
```

## 📦 Order Status Flow

```
Order Created → Create Shipment → Generate AWB → Track → Delivered
     ↓              ↓               ↓           ↓         ↓
   [NEW]      [PROCESSING]    [SHIPPED]  [IN_TRANSIT] [DELIVERED]
```

## 🔄 Return/Exchange Flow

```
Return Request → Generate Return AWB → Customer Pickup → Refund
Exchange Request → Return AWB + New Shipment → Swap Items
```

## 🎨 UI Component States

### Buttons Based on Order Status

```jsx
const ShiprocketActions = ({ order }) => {
  return (
    <div className="shiprocket-actions">
      {/* Step 1: Create Shipment */}
      {!order.shiprocketOrderId && (
        <button onClick={() => createShipment(order._id)}>
          📦 Create Shipment
        </button>
      )}
      
      {/* Step 2: Generate AWB */}
      {order.shiprocketOrderId && !order.awbNumber && (
        <button onClick={() => generateAWB(order._id)}>
          🏷️ Generate AWB
        </button>
      )}
      
      {/* Step 3: Track Shipment */}
      {order.awbNumber && (
        <button onClick={() => trackShipment(order._id)}>
          📍 Track Shipment
        </button>
      )}
      
      {/* Return/Exchange Options */}
      {order.status === 'DELIVERED' && (
        <div>
          <button onClick={() => createReturn(order._id)}>
            ↩️ Create Return
          </button>
          <button onClick={() => createExchange(order._id)}>
            🔄 Create Exchange
          </button>
        </div>
      )}
    </div>
  );
};
```

## 📱 Status Indicators

```jsx
const StatusBadge = ({ status, awbNumber }) => {
  const statusConfig = {
    'NEW': { bg: 'bg-blue-100', text: 'text-blue-800', icon: '📦' },
    'PROCESSING': { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: '⚙️' },
    'SHIPPED': { bg: 'bg-purple-100', text: 'text-purple-800', icon: '🚚' },
    'IN_TRANSIT': { bg: 'bg-orange-100', text: 'text-orange-800', icon: '📍' },
    'DELIVERED': { bg: 'bg-green-100', text: 'text-green-800', icon: '✅' }
  };
  
  const config = statusConfig[status] || statusConfig['NEW'];
  
  return (
    <div className={`${config.bg} ${config.text} px-3 py-1 rounded-full`}>
      {config.icon} {status}
      {awbNumber && <div className="text-xs">AWB: {awbNumber}</div>}
    </div>
  );
};
```

## 🚨 Error Handling

```javascript
const handleShiprocketError = (error, operation) => {
  const errorMessages = {
    'INSUFFICIENT_BALANCE': 'Shiprocket wallet balance is low. Please add funds.',
    'AUTHENTICATION_FAILED': 'Shiprocket authentication failed. Please contact support.',
    'PINCODE_NOT_SERVICEABLE': 'Delivery not available for this pincode.',
    'AWB_GENERATION_FAILED': 'AWB generation failed. Please try again.',
    'ORDER_NOT_FOUND': 'Order not found in Shiprocket system.'
  };
  
  const message = errorMessages[error.code] || `${operation} failed. Please try again.`;
  
  // Show error notification
  showErrorNotification(message);
};
```

## 📊 Data Models

### Order Object (Updated with Shiprocket fields)
```javascript
{
  _id: "order_id",
  orderNumber: "ORD_123456",
  // Shiprocket specific fields
  shiprocketOrderId: 12345,        // After create shipment
  shiprocketShipmentId: 67890,     // After create shipment  
  awbNumber: "AWB123456789",       // After generate AWB
  trackingUrl: "https://track...", // After generate AWB
  courierName: "Delhivery",        // After generate AWB
  expectedDelivery: "2025-10-05",  // After generate AWB
  // Return/Exchange tracking
  returnOrderId: "R_ORD_123",      // If return created
  exchangeOrderId: "EX_ORD_123"    // If exchange created
}
```

## ⚡ Quick Implementation Steps

1. **Add Shiprocket buttons to order management page**
2. **Implement the 3 core functions**: `createShipment`, `generateAWB`, `trackShipment`
3. **Add status indicators** for shipping progress
4. **Handle return/exchange workflows**
5. **Add error notifications** for failed operations

## 🔗 Related Files

- Full Documentation: `SHIPROCKET_FRONTEND_INTEGRATION_GUIDE.md`
- Backend Configuration: `src/controllers/paymentController/`
- API Endpoints: All implemented and ready

---
*Ready for immediate implementation! 🚀*
