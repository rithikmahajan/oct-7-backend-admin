# 📋 Shiprocket API Endpoints - Complete Documentation

## Table of Contents
1. [Base Configuration](#base-configuration)
2. [Authentication Endpoints](#authentication-endpoints)
3. [Order Management Endpoints](#order-management-endpoints)
4. [Shipment Management Endpoints](#shipment-management-endpoints)
5. [Courier Management Endpoints](#courier-management-endpoints)
6. [Tracking & Monitoring Endpoints](#tracking--monitoring-endpoints)
7. [Pickup Management Endpoints](#pickup-management-endpoints)
8. [Returns & RTO Management](#returns--rto-management)
9. [Account & Wallet Management](#account--wallet-management)
10. [Webhook Management](#webhook-management)
11. [NDR (Non-Delivery Report) Management](#ndr-management)
12. [Analytics & Reports](#analytics--reports)
13. [Bulk Operations](#bulk-operations)
14. [Miscellaneous Endpoints](#miscellaneous-endpoints)

---

## Base Configuration

```javascript
const SHIPROCKET_API_BASE = "https://apiv2.shiprocket.in/v1/external";
const HEADERS = {
  "Content-Type": "application/json",
  "Authorization": `Bearer ${token}`
};
```

---

## Authentication Endpoints

### 1. Login/Generate Token
```
POST /auth/login
```
**Purpose**: Generate authentication token for API access
**Headers**: `Content-Type: application/json`
**Body**:
```json
{
  "email": "your_email@domain.com",
  "password": "your_password"
}
```
**Response**:
```json
{
  "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "id": 12345,
  "first_name": "John",
  "last_name": "Doe",
  "email": "your_email@domain.com",
  "company_id": 67890
}
```

---

## Order Management Endpoints

### 1. Create Order
```
POST /orders/create/adhoc
```
**Purpose**: Create a new order in Shiprocket
**Headers**: `Authorization: Bearer {token}`
**Body**:
```json
{
  "order_id": "ORD123456",
  "order_date": "2024-10-05 10:30",
  "pickup_location": "Primary",
  "channel_id": "",
  "comment": "Reseller: M/s Goku",
  "billing_customer_name": "John Doe",
  "billing_last_name": "Doe",
  "billing_address": "123 Main Street",
  "billing_address_2": "Apt 4B",
  "billing_city": "New Delhi",
  "billing_pincode": "110001",
  "billing_state": "Delhi",
  "billing_country": "India",
  "billing_email": "john@example.com",
  "billing_phone": "9999999999",
  "shipping_is_billing": true,
  "shipping_customer_name": "",
  "shipping_last_name": "",
  "shipping_address": "",
  "shipping_address_2": "",
  "shipping_city": "",
  "shipping_pincode": "",
  "shipping_country": "",
  "shipping_state": "",
  "shipping_email": "",
  "shipping_phone": "",
  "order_items": [
    {
      "name": "Product Name",
      "sku": "SKU123",
      "units": 1,
      "selling_price": "999",
      "discount": "",
      "tax": "",
      "hsn": 441122
    }
  ],
  "payment_method": "COD",
  "shipping_charges": 0,
  "giftwrap_charges": 0,
  "transaction_charges": 0,
  "total_discount": 0,
  "sub_total": 999,
  "length": 10,
  "breadth": 15,
  "height": 20,
  "weight": 2.0
}
```

### 2. Get Order Details
```
GET /orders/show/{order_id}
```
**Purpose**: Retrieve details of a specific order

### 3. Update Order
```
POST /orders/update/adhoc
```
**Purpose**: Update existing order details

### 4. Cancel Order
```
POST /orders/cancel
```
**Body**:
```json
{
  "ids": [12345, 67890]
}
```

---

## Shipment Management Endpoints

### 1. Create Shipment
```
POST /shipments/create/adhoc
```
**Purpose**: Create shipment for existing order
**Body**:
```json
{
  "shipments": [
    {
      "order_id": "ORD123456",
      "courier_id": 12,
      "pickup_location": "Primary"
    }
  ]
}
```

### 2. Get Shipment Details
```
GET /shipments/show/{shipment_id}
```

### 3. Generate AWB (Air Waybill)
```
POST /courier/assign/awb
```
**Purpose**: Generate AWB for shipment
**Body**:
```json
{
  "shipment_id": 12345,
  "courier_id": 29
}
```

### 4. Generate Label
```
POST /courier/generate/label
```
**Body**:
```json
{
  "shipment_id": [12345, 67890]
}
```

### 5. Request Pickup
```
POST /courier/generate/pickup
```
**Body**:
```json
{
  "shipment_id": [12345, 67890]
}
```

### 6. Cancel Shipment
```
POST /shipments/cancel
```
**Body**:
```json
{
  "awbs": ["AWB123456789"]
}
```

---

## Courier Management Endpoints

### 1. Get Available Couriers
```
GET /courier/serviceability/
```
**Query Parameters**:
- `pickup_postcode`: Origin pincode
- `delivery_postcode`: Destination pincode
- `weight`: Package weight in kg
- `cod`: 1 for COD, 0 for prepaid

### 2. Check Courier Serviceability
```
GET /courier/serviceability/
```
**Purpose**: Check if courier service is available for route

### 3. Get Courier Details
```
GET /courier/companies
```
**Purpose**: Get list of all available courier companies

### 4. Get Courier Rates
```
POST /courier/serviceability/
```
**Body**:
```json
{
  "pickup_postcode": "110001",
  "delivery_postcode": "400001",
  "weight": 1.0,
  "cod": 0
}
```

---

## Tracking & Monitoring Endpoints

### 1. Track Shipment by AWB
```
GET /courier/track/awb/{awb_code}
```
**Purpose**: Track shipment using AWB code

### 2. Track Multiple Shipments
```
GET /courier/track/shipments/{shipment_ids}
```
**Purpose**: Track multiple shipments by IDs

### 3. Get Tracking Data
```
POST /courier/track
```
**Body**:
```json
{
  "awb": "AWB123456789"
}
```

### 4. Webhook Tracking Data
```
GET /courier/track/awb/{awb_code}
```
**Purpose**: Get detailed tracking information for webhooks

---

## Pickup Management Endpoints

### 1. Get Pickup Locations
```
GET /settings/company/pickup
```
**Purpose**: Retrieve all configured pickup locations

### 2. Add Pickup Location
```
POST /settings/company/pickup
```
**Body**:
```json
{
  "pickup_location": "Warehouse 2",
  "name": "John Doe",
  "email": "pickup@company.com",
  "phone": "9999999999",
  "address": "123 Warehouse Street",
  "address_2": "Building A",
  "city": "Mumbai",
  "state": "Maharashtra",
  "country": "India",
  "pin_code": "400001"
}
```

### 3. Update Pickup Location
```
POST /settings/company/pickup
```

### 4. Schedule Pickup
```
POST /courier/generate/pickup
```

---

## Returns & RTO Management

### 1. Create Return Order
```
POST /orders/create/return
```
**Body**:
```json
{
  "order_id": "RET123456",
  "order_date": "2024-10-05 10:30",
  "channel_id": "return_channel",
  "pickup_customer_name": "Customer Name",
  "pickup_address": "Customer Address",
  "pickup_city": "Customer City",
  "pickup_state": "Customer State",
  "pickup_country": "India",
  "pickup_pincode": "400001",
  "pickup_email": "customer@email.com",
  "pickup_phone": "9999999999",
  "shipping_customer_name": "Warehouse Name",
  "shipping_address": "Warehouse Address",
  "shipping_city": "Delhi",
  "shipping_state": "Delhi",
  "shipping_country": "India",
  "shipping_pincode": "110001",
  "order_items": [
    {
      "name": "Return Item",
      "sku": "SKU123",
      "units": 1,
      "selling_price": "999"
    }
  ],
  "payment_method": "Pickup",
  "weight": 0.5,
  "length": 10,
  "breadth": 10,
  "height": 10
}
```

### 2. Get RTO Details
```
GET /orders/processing/rto
```

### 3. Update RTO Reasons
```
POST /orders/rto-reasons/update
```

---

## Account & Wallet Management

### 1. Get Wallet Balance
```
GET /account/details/
```
**Purpose**: Check account wallet balance and details

### 2. Get Company Profile
```
GET /settings/company/profile
```

### 3. Get Billing Details
```
GET /account/billing-details
```

### 4. Add Wallet Balance
```
POST /account/add/balance
```

---

## Webhook Management

### 1. Create Webhook
```
POST /webhooks/create
```
**Body**:
```json
{
  "event": "order_placed",
  "url": "https://your-domain.com/webhooks/shiprocket",
  "username": "webhook_user",
  "password": "webhook_password"
}
```

### 2. Get Webhook List
```
GET /webhooks/
```

### 3. Update Webhook
```
POST /webhooks/update/{webhook_id}
```

### 4. Delete Webhook
```
DELETE /webhooks/delete/{webhook_id}
```

### 5. Test Webhook
```
POST /webhooks/test
```

---

## NDR (Non-Delivery Report) Management

### 1. Get NDR Details
```
GET /courier/track/ndr/{awb_code}
```

### 2. Update NDR Status
```
POST /courier/track/ndr/update
```
**Body**:
```json
{
  "awb": "AWB123456789",
  "action": "re_attempt",
  "comment": "Customer will be available tomorrow"
}
```

### 3. Get NDR Actions
```
GET /courier/track/ndr/actions
```

---

## Analytics & Reports

### 1. Get Order Reports
```
GET /reports/orders
```
**Query Parameters**:
- `start_date`: YYYY-MM-DD
- `end_date`: YYYY-MM-DD
- `status`: order status

### 2. Get Shipment Reports
```
GET /reports/shipments
```

### 3. Get Revenue Analytics
```
GET /analytics/revenue
```

### 4. Get Performance Metrics
```
GET /analytics/performance
```

---

## Bulk Operations

### 1. Bulk Create Orders
```
POST /orders/create/bulk
```
**Body**:
```json
{
  "orders": [
    {
      "order_id": "BULK001",
      // ... order details
    },
    {
      "order_id": "BULK002",
      // ... order details
    }
  ]
}
```

### 2. Bulk Create Shipments
```
POST /shipments/create/bulk
```

### 3. Bulk Generate AWB
```
POST /courier/assign/awb/bulk
```

### 4. Bulk Track Shipments
```
POST /courier/track/bulk
```
**Body**:
```json
{
  "awbs": ["AWB123", "AWB456", "AWB789"]
}
```

### 5. Bulk Cancel Orders
```
POST /orders/cancel/bulk
```

---

## Miscellaneous Endpoints

### 1. Check Pincode Serviceability
```
GET /courier/serviceability/
```

### 2. Get State and City List
```
GET /external/settings/state-city
```

### 3. Get Packaging Information
```
GET /products/packaging
```

### 4. Upload Documents
```
POST /orders/document/upload
```

### 5. Get Currency Rates
```
GET /external/settings/currency-conversion
```

### 6. Generate Invoice
```
POST /orders/generate/invoice
```

### 7. Generate Manifest
```
POST /courier/generate/manifest
```

### 8. Get COD Remittance
```
GET /accounts/remittances
```

### 9. Get Freight Charges
```
POST /courier/freight-calculator
```

### 10. Update Order Tags
```
POST /orders/update/tags
```

---

## Error Handling & Response Codes

### Common HTTP Status Codes
- `200`: Success
- `400`: Bad Request - Invalid parameters
- `401`: Unauthorized - Invalid or expired token
- `403`: Forbidden - Insufficient permissions
- `404`: Not Found - Resource doesn't exist
- `422`: Unprocessable Entity - Validation errors
- `429`: Too Many Requests - Rate limit exceeded
- `500`: Internal Server Error

### Sample Error Response
```json
{
  "message": "The given data was invalid.",
  "errors": {
    "pickup_postcode": [
      "The pickup postcode field is required."
    ]
  }
}
```

---

## Rate Limiting
- **Default Limit**: 100 requests per minute
- **Bulk Operations**: 10 requests per minute
- **Tracking**: 200 requests per minute

---

## Authentication Token Management

### Token Caching Implementation
```javascript
let shiprocketToken = null;
let tokenExpiryTime = null;

async function getShiprocketToken() {
  if (shiprocketToken && tokenExpiryTime && Date.now() < tokenExpiryTime) {
    return shiprocketToken;
  }

  const response = await fetch(`${SHIPROCKET_API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ 
      email: SHIPROCKET_EMAIL, 
      password: SHIPROCKET_PASSWORD 
    }),
  });

  const data = await response.json();
  if (response.ok && data.token) {
    shiprocketToken = data.token;
    tokenExpiryTime = Date.now() + (10 * 60 * 60 * 1000); // 10 hours
    return shiprocketToken;
  }
  
  throw new Error('Failed to authenticate with Shiprocket');
}
```

---

## Sample Implementation

### Complete Order Flow
```javascript
// 1. Create Order
const orderResponse = await fetch(`${SHIPROCKET_API_BASE}/orders/create/adhoc`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  },
  body: JSON.stringify(orderData)
});

// 2. Check Courier Serviceability
const courierResponse = await fetch(`${SHIPROCKET_API_BASE}/courier/serviceability/`, {
  method: "GET",
  headers: {
    "Authorization": `Bearer ${token}`
  }
});

// 3. Generate AWB
const awbResponse = await fetch(`${SHIPROCKET_API_BASE}/courier/assign/awb`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  },
  body: JSON.stringify({
    shipment_id: shipmentId,
    courier_id: courierId
  })
});

// 4. Generate Label
const labelResponse = await fetch(`${SHIPROCKET_API_BASE}/courier/generate/label`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  },
  body: JSON.stringify({
    shipment_id: [shipmentId]
  })
});

// 5. Track Shipment
const trackingResponse = await fetch(`${SHIPROCKET_API_BASE}/courier/track/awb/${awbCode}`, {
  method: "GET",
  headers: {
    "Authorization": `Bearer ${token}`
  }
});
```

---

## Environment Configuration

### Required Environment Variables
```bash
SHIPROCKET_EMAIL=your_email@domain.com
SHIPROCKET_PASSWORD=your_password
SHIPROCKET_API_BASE=https://apiv2.shiprocket.in/v1/external
SHIPROCKET_WEBHOOK_URL=https://your-domain.com/webhooks/shiprocket
```

---

## Best Practices

1. **Token Management**: Always cache tokens and check expiry
2. **Error Handling**: Implement proper retry logic for failed requests
3. **Rate Limiting**: Respect API rate limits to avoid blocking
4. **Webhook Security**: Validate webhook signatures for security
5. **Bulk Operations**: Use bulk endpoints for multiple operations
6. **Monitoring**: Track API usage and response times
7. **Testing**: Use test environment before production deployment

---

## Testing Endpoints

### Sandbox Environment
```
Base URL: https://apiv2.shiprocket.in/v1/external
```

### Test Credentials
- Use your actual Shiprocket account credentials
- Test with small orders first
- Verify webhook endpoints before going live

---

*This documentation covers all major Shiprocket API endpoints. For the most up-to-date information, always refer to the official Shiprocket API documentation and your account dashboard.*
