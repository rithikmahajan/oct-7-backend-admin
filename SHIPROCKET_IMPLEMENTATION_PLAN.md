# 🚀 SHIPROCKET API IMPLEMENTATION PLAN

## 📋 **BACKEND DEVELOPMENT ROADMAP**

**Priority**: 🔴 **URGENT - Critical Path**  
**Timeline**: 5 working days  
**Dependencies**: Frontend team waiting

---

## 🎯 **MISSING API ENDPOINTS TO IMPLEMENT**

### **1. Create Shiprocket Order**
```javascript
// POST /api/orders/create-shiprocket-order/:orderId
exports.createShiprocketOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { pickupLocationId } = req.body;
    
    // Get order details from database
    // Create shipment in Shiprocket
    // Return shipment_id and order_id
    
    res.json({
      success: true,
      message: "Shiprocket order created successfully",
      data: {
        order_id: shiprocketOrderId,
        shipment_id: shiprocketShipmentId,
        status: "NEW",
        channel_order_id: orderNumber,
        awb: null
      }
    });
  } catch (error) {
    // Error handling
  }
};
```

### **2. Generate AWB**
```javascript
// POST /api/orders/generate-awb/:orderId
exports.generateAWB = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { preferredCourier } = req.body;
    
    // Get order with shiprocket_shipment_id
    // Call generateAWBWithCourier function (already exists)
    // Update order with AWB details
    
    res.json({
      success: true,
      message: "AWB generated successfully",
      data: {
        awb_code: awbNumber,
        courier_company_id: courierCompanyId,
        courier_name: courierName,
        tracking_url: trackingUrl,
        expected_delivery_date: expectedDelivery,
        shipment_id: shipmentId
      }
    });
  } catch (error) {
    // Error handling
  }
};
```

### **3. Track Shipment by Order ID**
```javascript
// GET /api/orders/track-shipment/:orderId
exports.trackShipmentByOrderId = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    // Get order with AWB number
    // Call existing tracking function
    // Format response for frontend
    
    res.json({
      success: true,
      tracking_data: {
        awb_code: awbNumber,
        courier_name: courierName,
        current_status: currentStatus,
        shipment_track: trackingEvents,
        expected_delivery: expectedDelivery
      }
    });
  } catch (error) {
    // Error handling
  }
};
```

### **4. Process Return AWB**
```javascript
// POST /api/orders/process-return-awb/:orderId
exports.processReturnAWB = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    // Get return order details
    // Generate return AWB with Shiprocket
    // Update return order with AWB
    
    res.json({
      success: true,
      message: "Return AWB generated successfully",
      data: {
        return_awb: returnAwbNumber,
        pickup_scheduled_date: pickupDate,
        tracking_url: returnTrackingUrl
      }
    });
  } catch (error) {
    // Error handling
  }
};
```

### **5. Check Serviceability**
```javascript
// POST /api/orders/check-serviceability
exports.checkServiceability = async (req, res) => {
  try {
    const { pickupPincode, deliveryPincode, weight } = req.body;
    
    // Call existing checkCourierServiceability function
    // Format response for frontend
    
    res.json({
      success: true,
      data: {
        available_couriers: couriersList.map(courier => ({
          courier_company_id: courier.id,
          courier_name: courier.name,
          freight_charge: courier.rate,
          cod_charges: courier.cod_charges,
          estimated_delivery_days: courier.estimated_delivery_days
        }))
      }
    });
  } catch (error) {
    // Error handling
  }
};
```

---

## 🔧 **IMPLEMENTATION STEPS**

### **Day 1: Core Shipment Functions**
- [ ] Implement `createShiprocketOrder` endpoint
- [ ] Implement `generateAWB` endpoint  
- [ ] Add proper error handling for both
- [ ] Test with existing Shiprocket helper functions

### **Day 2: Tracking & Serviceability**
- [ ] Implement `trackShipmentByOrderId` endpoint
- [ ] Implement `checkServiceability` endpoint
- [ ] Update routing in `OrderRoutes.js`
- [ ] Test all new endpoints

### **Day 3: Returns Integration**
- [ ] Implement `processReturnAWB` endpoint
- [ ] Update existing return endpoint format
- [ ] Update existing exchange endpoint format
- [ ] Test return/exchange workflows

### **Day 4: Error Handling & Validation**
- [ ] Add comprehensive error handling
- [ ] Add input validation middleware
- [ ] Add Shiprocket wallet balance checks
- [ ] Document all error responses

### **Day 5: Testing & Documentation**
- [ ] End-to-end API testing
- [ ] Performance testing
- [ ] Update API documentation
- [ ] Coordinate with frontend team for testing

---

## 📂 **FILES TO MODIFY**

### **1. Controller File**
```
/src/controllers/paymentController/OrderController.js
- Add 5 new exported functions
- Update existing return/exchange functions
```

### **2. Routes File** 
```
/src/routes/OrderRoutes.js
- Add 5 new route definitions
- Import new controller functions
```

### **3. Model Updates**
```
/src/models/Order.js
- Add shiprocket_order_id field
- Add shiprocket_shipment_id field  
- Add awb_number field
- Add tracking_url field
```

---

## 🧪 **TESTING STRATEGY**

### **Unit Testing**
- [ ] Test each new endpoint individually
- [ ] Mock Shiprocket API responses
- [ ] Test error scenarios

### **Integration Testing**  
- [ ] Test complete shipping workflow
- [ ] Test return/exchange workflows
- [ ] Test with real Shiprocket sandbox

### **Frontend Integration Testing**
- [ ] Test with frontend team
- [ ] Validate request/response formats
- [ ] Test error handling

---

## ⚡ **QUICK WIN OPTION**

### **Minimum Viable Product (3 Days)**
Focus on core shipping only:
1. ✅ `createShiprocketOrder` 
2. ✅ `generateAWB`
3. ✅ `trackShipmentByOrderId`

**Skip for MVP**:
- Return AWB generation (use manual process)
- Serviceability checking (assume all serviceable)

---

## 🚨 **RISK MITIGATION**

### **Technical Risks**
- **Shiprocket API changes**: Use latest documentation
- **Rate limiting**: Implement proper retry logic
- **Wallet balance**: Add balance checks before operations

### **Timeline Risks**
- **Scope creep**: Stick to defined endpoints only
- **Testing delays**: Parallelize frontend testing
- **Integration issues**: Daily coordination calls

---

## 📞 **COORDINATION POINTS**

### **Daily Standups (30 min)**
- Backend development progress
- Frontend testing readiness
- Blocker identification
- Timeline adjustments

### **Integration Testing (Day 3-4)**
- Backend provides test endpoints
- Frontend tests integration
- Bug fixes and adjustments

---

## ✅ **SUCCESS CRITERIA**

### **Technical Success**
- [ ] All 5 endpoints implemented and working
- [ ] Response formats match frontend expectations
- [ ] Error handling comprehensive
- [ ] Performance acceptable (<500ms response)

### **Project Success**  
- [ ] Frontend team can complete integration
- [ ] Shipping workflow end-to-end functional
- [ ] Return/exchange workflows working
- [ ] Production deployment ready

---

## 🎯 **GO/NO-GO DECISION POINTS**

### **End of Day 2**
- **GO**: Core shipping endpoints working
- **NO-GO**: Major technical blockers identified

### **End of Day 4**
- **GO**: All endpoints working, frontend testing positive
- **NO-GO**: Integration issues or timeline overrun

---

**Next Step**: **Immediate backend development kickoff meeting** 🚀
