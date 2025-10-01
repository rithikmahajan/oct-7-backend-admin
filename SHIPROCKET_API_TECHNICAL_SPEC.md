# 🔧 SHIPROCKET API TECHNICAL SPECIFICATION

## 📋 **API CONTRACT VERIFICATION**

**Backend Implementation**: Complete  
**Frontend Verification**: Required  
**Server URL**: `http://localhost:8000` (Development)

---

## 🚀 **IMPLEMENTED API ENDPOINTS**

### **1. Create Shiprocket Order**
```http
POST /api/orders/create-shiprocket-order/:orderId
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request:**
```json
{
  "pickupLocationId": "Primary"  // Optional
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Shiprocket order created successfully",
  "data": {
    "order_id": 12345,
    "shipment_id": 67890,
    "status": "NEW",
    "channel_order_id": "673abc123def456",
    "awb": null
  }
}
```

**Error Response (400/404/500):**
```json
{
  "success": false,
  "error": "Order not found",
  "message": "No order exists with the provided ID"
}
```

---

### **2. Generate AWB**
```http
POST /api/orders/generate-awb/:orderId
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request:**
```json
{
  "preferredCourier": "bluedart"  // Optional
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "AWB generated successfully",
  "data": {
    "awb_code": "1234567890123",
    "courier_company_id": 29,
    "courier_name": "Bluedart",
    "tracking_url": "https://www.bluedart.com/tracking",
    "expected_delivery_date": "2025-10-05T00:00:00.000Z",
    "shipment_id": 67890
  }
}
```

---

### **3. Track Shipment by Order ID**
```http
GET /api/orders/track-shipment/:orderId
Authorization: Bearer {jwt_token}
```

**Success Response (200):**
```json
{
  "success": true,
  "tracking_data": {
    "awb_code": "1234567890123",
    "courier_name": "Bluedart",
    "current_status": "In Transit",
    "shipment_track": [
      {
        "date": "2025-10-01",
        "activity": "Shipment picked up from origin",
        "location": "Mumbai, Maharashtra"
      },
      {
        "date": "2025-10-02", 
        "activity": "In transit to destination",
        "location": "Delhi, Delhi"
      }
    ],
    "expected_delivery": "2025-10-05T00:00:00.000Z",
    "tracking_url": "https://www.bluedart.com/tracking"
  }
}
```

---

### **4. Process Return AWB**
```http
POST /api/orders/process-return-awb/:orderId
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request:** (No body required)

**Success Response (200):**
```json
{
  "success": true,
  "message": "Return AWB generated successfully",
  "data": {
    "return_awb": "RET1234567890",
    "pickup_scheduled_date": "2025-10-03",
    "tracking_url": "https://www.bluedart.com/tracking?awb=RET1234567890"
  }
}
```

---

### **5. Check Serviceability**
```http
POST /api/orders/check-serviceability
Content-Type: application/json
```

**Request:**
```json
{
  "pickupPincode": "560001",
  "deliveryPincode": "110001", 
  "weight": 0.5
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "available_couriers": [
      {
        "courier_company_id": 29,
        "courier_name": "Bluedart",
        "freight_charge": 67.5,
        "cod_charges": 0,
        "estimated_delivery_days": "2-3"
      },
      {
        "courier_company_id": 12,
        "courier_name": "Delhivery",
        "freight_charge": 45.2,
        "cod_charges": 15.0,
        "estimated_delivery_days": "3-4"
      }
    ],
    "pickup_pincode": "560001",
    "delivery_pincode": "110001",
    "weight": 0.5
  }
}
```

---

## 🔍 **EXISTING ENDPOINTS (No Changes Needed)**

### **Shiprocket Authentication**
```http
POST /api/orders/shiprocket/auth
```
**Response:** `{ "success": true, "token": "..." }`

### **Track by AWB Code**
```http
GET /api/orders/shiprocket/track/:awbCode
```
**Response:** Shiprocket tracking data

---

## ⚠️ **IMPORTANT VALIDATION NOTES**

### **Order ID Format**
- Must be valid MongoDB ObjectId (24 hex characters)
- Example: `673abc123def456789012345`

### **Authentication**
- All endpoints except `check-serviceability` require JWT token
- Token format: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

### **Error Codes**
- `400` - Bad Request (invalid data)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (not your order)
- `404` - Not Found (order doesn't exist)
- `500` - Server Error (Shiprocket API issues)

### **Order Prerequisites**
- **Create Shiprocket Order**: Order must exist and belong to authenticated user
- **Generate AWB**: Order must have `shiprocket_shipment_id` (created first)
- **Track Shipment**: Order must have `awb_code` (AWB generated first)
- **Process Return**: Order must have active return request

---

## 🧪 **QUICK TEST COMMANDS**

```bash
# Set variables
export JWT_TOKEN="your_jwt_token_here"
export ORDER_ID="your_order_id_here"
export BASE_URL="http://localhost:8000"

# 1. Check serviceability (no auth needed)
curl -X POST $BASE_URL/api/orders/check-serviceability \
  -H "Content-Type: application/json" \
  -d '{"pickupPincode":"560001","deliveryPincode":"110001","weight":0.5}'

# 2. Create Shiprocket order
curl -X POST $BASE_URL/api/orders/create-shiprocket-order/$ORDER_ID \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"pickupLocationId":"Primary"}'

# 3. Generate AWB
curl -X POST $BASE_URL/api/orders/generate-awb/$ORDER_ID \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{}'

# 4. Track shipment
curl -X GET $BASE_URL/api/orders/track-shipment/$ORDER_ID \
  -H "Authorization: Bearer $JWT_TOKEN"

# 5. Process return AWB
curl -X POST $BASE_URL/api/orders/process-return-awb/$ORDER_ID \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json"
```

---

## ✅ **FRONTEND VERIFICATION CHECKLIST**

Mark each item when verified:

### **Endpoint URLs**
- [ ] `/api/orders/create-shiprocket-order/:orderId` - URL matches expectation
- [ ] `/api/orders/generate-awb/:orderId` - URL matches expectation  
- [ ] `/api/orders/track-shipment/:orderId` - URL matches expectation
- [ ] `/api/orders/process-return-awb/:orderId` - URL matches expectation
- [ ] `/api/orders/check-serviceability` - URL matches expectation

### **Request Formats** 
- [ ] Create order request body is acceptable
- [ ] Generate AWB request body is acceptable
- [ ] Track shipment requires no body (acceptable)
- [ ] Return AWB requires no body (acceptable)
- [ ] Serviceability request format is correct

### **Response Formats**
- [ ] Create order response has all needed fields
- [ ] Generate AWB response has all needed fields
- [ ] Track shipment response format works for UI
- [ ] Return AWB response format works for UI  
- [ ] Serviceability response format works for dropdowns

### **Authentication**
- [ ] JWT Bearer token format is correct
- [ ] Error responses for invalid auth are handled
- [ ] Non-authenticated endpoints work without token

### **Error Handling**
- [ ] Error response format is consistent
- [ ] Error messages are user-friendly
- [ ] HTTP status codes are appropriate

---

## 📝 **FRONTEND FEEDBACK FORM**

```markdown
## VERIFICATION RESULTS

### ✅ APPROVED (Working as expected)
- 
- 
-

### ❌ NEEDS CHANGES
**Endpoint**: 
**Issue**: 
**Required Change**: 

**Endpoint**: 
**Issue**: 
**Required Change**: 

### ❓ QUESTIONS
1. 
2. 
3. 

### 📱 UI INTEGRATION NOTES
- 
- 
-

### ⏱️ TIMELINE
- Testing completed: 
- Integration estimate:
- Production ready:
```

---

**🎯 This document contains the exact API specifications implemented in the backend. Please verify compatibility and report any mismatches.**
