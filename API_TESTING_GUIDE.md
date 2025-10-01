# 🧪 API TESTING GUIDE - LOCALHOST:8080

**Server**: ✅ LIVE on `localhost:8080`  
**Status**: Ready for Frontend Integration  
**Date**: October 1, 2025

---

## ⚡ **QUICK API TESTS**

### **1. Server Health Check**
```bash
curl http://localhost:8080/
# Expected: API response or server info
```

### **2. Test Guest Cart (No Auth)**
```bash
curl -X POST http://localhost:8080/api/cart/ \
  -H "Content-Type: application/json" \
  -d '{
    "itemId": "670bc02847d98734c49d4d60",
    "size": "M", 
    "sku": "TEST_SKU_001",
    "quantity": 1,
    "sessionId": "guest_test_frontend_123"
  }'
```

### **3. Get Guest Cart**
```bash
curl "http://localhost:8080/api/cart/user?sessionId=guest_test_frontend_123"
```

### **4. Firebase Authentication Test**
```bash
curl -X POST http://localhost:8080/api/auth/login/firebase \
  -H "Content-Type: application/json" \
  -d '{
    "idToken": "YOUR_FIREBASE_ID_TOKEN_HERE"
  }'
```

### **5. Test Shiprocket Serviceability (With Auth)**
```bash
# First get JWT token from step 4, then:
curl -X POST http://localhost:8080/api/shiprocket/check-serviceability \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_FROM_STEP_4" \
  -d '{
    "pickup_postcode": "400001",
    "delivery_postcode": "110001",
    "weight": 0.5,
    "cod": 0
  }'
```

---

## 🔄 **FRONTEND IMPLEMENTATION WORKFLOW**

### **Step 1: Update Base URL**
```javascript
// In your API configuration
const API_BASE_URL = 'http://localhost:8080';
```

### **Step 2: Test Guest Cart**
```javascript
// Test adding to cart without authentication
const testGuestCart = async () => {
  const response = await fetch('http://localhost:8080/api/cart/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      itemId: 'test_item_id',
      size: 'M',
      sku: 'TEST_SKU',
      quantity: 1,
      sessionId: 'frontend_test_session_123'
    })
  });
  
  const result = await response.json();
  console.log('Guest Cart Test:', result);
};
```

### **Step 3: Test Authentication**
```javascript
// Test Firebase authentication
const testAuth = async (firebaseIdToken) => {
  const response = await fetch('http://localhost:8080/api/auth/login/firebase', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      idToken: firebaseIdToken
    })
  });
  
  const result = await response.json();
  console.log('Auth Test:', result);
  
  // Store JWT token
  if (result.success && result.token) {
    localStorage.setItem('authToken', result.token);
  }
};
```

### **Step 4: Test Shiprocket**
```javascript
// Test Shiprocket integration (requires JWT token)
const testShiprocket = async () => {
  const token = localStorage.getItem('authToken');
  
  const response = await fetch('http://localhost:8080/api/shiprocket/check-serviceability', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      pickup_postcode: '400001',
      delivery_postcode: '110001',
      weight: 0.5,
      cod: 0
    })
  });
  
  const result = await response.json();
  console.log('Shiprocket Test:', result);
};
```

---

## 📊 **EXPECTED API RESPONSES**

### **✅ Guest Cart Success**
```json
{
  "success": true,
  "message": "Item added to guest cart successfully",
  "data": {
    "sessionId": "guest_test_frontend_123",
    "item": "670bc02847d98734c49d4d60",
    "quantity": 1,
    "size": "M"
  }
}
```

### **✅ Authentication Success**
```json
{
  "success": true,
  "message": "User authenticated successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "user_id_here",
    "firebaseUid": "firebase_uid_here",
    "email": "user@example.com",
    "name": "User Name"
  }
}
```

### **✅ Shiprocket Success**
```json
{
  "success": true,
  "message": "Serviceability checked successfully",
  "data": {
    "delivery_available": true,
    "estimated_delivery_days": "2-3",
    "rate": 50
  }
}
```

### **❌ Error Responses**
```json
// Authentication Required
{
  "success": false,
  "message": "Authentication required for this endpoint",
  "requireAuth": true
}

// Invalid Data
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "itemId is required",
    "quantity must be a positive number"
  ]
}
```

---

## 🎯 **INTEGRATION TESTING CHECKLIST**

### **Backend Verification** ✅
- [x] Server running on localhost:8080
- [x] Database connected
- [x] Firebase Admin SDK initialized
- [x] All routes mounted correctly

### **Frontend Testing** 🔄
- [ ] Update API base URL to localhost:8080
- [ ] Test guest cart operations
- [ ] Test guest wishlist operations  
- [ ] Test user authentication
- [ ] Test guest data transfer after login
- [ ] Test Shiprocket API calls
- [ ] Test checkout validation
- [ ] Handle all error scenarios

### **Full Flow Testing** 🔄
- [ ] Guest user adds items to cart
- [ ] Guest user logs in
- [ ] Guest cart transfers to user account
- [ ] User proceeds to checkout
- [ ] Shiprocket order creation
- [ ] AWB generation and tracking

---

## 🚨 **TROUBLESHOOTING**

### **Connection Issues**
```bash
# Check if server is running
curl http://localhost:8080/
# Should return API response

# Check server logs
# Look for: "Yoraa Backend Server LIVE on http://0.0.0.0:8080"
```

### **CORS Issues**
- Backend has CORS enabled
- If issues persist, check browser console
- Verify requests are going to localhost:8080

### **Authentication Issues**
- Ensure Firebase ID tokens are valid
- Check JWT token format in localStorage
- Verify Authorization header format: `Bearer <token>`

### **Shiprocket Issues**
- All Shiprocket endpoints require authentication
- Check API key configuration in environment variables
- Verify request body format matches documentation

---

**🚀 START INTEGRATION TESTING NOW!**

**Backend Status**: ✅ READY  
**Port**: 8080  
**Authentication**: Dual mode ready  
**Shiprocket**: All endpoints live  
**Frontend Action**: Update base URL and begin testing
