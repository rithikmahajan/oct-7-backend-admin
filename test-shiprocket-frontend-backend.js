// Test script to verify Shiprocket order creation API
// This script tests if the frontend request format matches the backend expectations

const testShiprocketOrderCreation = async () => {
  const adminToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdXRoUHJvdmlkZXIiOiJlbWFpbCIsImxhc3RMb2dpbkF0IjpudWxsLCJwcmVmZXJyZWRDb3VudHJ5IjoiSU4iLCJwcmVmZXJyZWRDdXJyZW5jeSI6IklOUiIsImxvY2F0aW9uVXBkYXRlZEF0IjpudWxsLCJfaWQiOiI2OGNkNzFmM2YzMWViNWQ3MmE2YzhlMjUiLCJuYW1lIjoiQWRtaW4gVXNlciIsInBoTm8iOiI3MDA2MTE0Njk1IiwiaXNWZXJpZmllZCI6dHJ1ZSwiaXNQaG9uZVZlcmlmaWVkIjp0cnVlLCJpc0VtYWlsVmVyaWZpZWQiOnRydWUsImlzQWRtaW4iOnRydWUsImlzUHJvZmlsZSI6dHJ1ZSwiZW1haWwiOiJhZG1pbkB5b3JhYS5jb20iLCJwbGF0Zm9ybSI6bnVsbCwiX192IjowLCJ1cGRhdGVkQXQiOiIyMDI1LTEwLTAyVDIxOjA0OjAyLjYyMFoiLCJpYXQiOjE3NTk2MjQ2MzYsImV4cCI6MTc2MjIxNjYzNn0.aqgi5TUpUf0fKFcy-WzgfcKGm0O5n6q6tqQt2c5c5J8";
  const orderId = "68e1ab09015f28d594523d36"; // Sample order ID
  const apiUrl = "http://localhost:8001";

  console.log("🧪 Testing Shiprocket Order Creation API");
  console.log("=" .repeat(50));

  try {
    // Test the exact format that our simplified frontend will send
    const requestBody = {
      pickupLocationId: "Primary"
    };

    console.log("📤 Request Body:", JSON.stringify(requestBody, null, 2));
    console.log("🎯 Endpoint: POST /api/admin/orders/:orderId/create-shiprocket-order");
    console.log("🔑 Using admin token:", adminToken.substring(0, 20) + "...");

    const response = await fetch(`${apiUrl}/api/admin/orders/${orderId}/create-shiprocket-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify(requestBody)
    });

    const result = await response.json();

    console.log("📥 Response Status:", response.status);
    console.log("📥 Response Body:", JSON.stringify(result, null, 2));

    if (response.ok && result.success) {
      console.log("✅ SUCCESS: Shiprocket order creation API works correctly!");
      console.log("📊 Created Order ID:", result.data?.order_id);
      console.log("📦 Created Shipment ID:", result.data?.shipment_id);
    } else {
      console.log("❌ FAILED: API returned error");
      console.log("💡 Error:", result.message || result.error);
    }

  } catch (error) {
    console.log("❌ NETWORK ERROR:", error.message);
  }

  console.log("=" .repeat(50));
  console.log("🔍 Frontend-Backend Compatibility Check Complete");
};

// Export for use in browser console or Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = testShiprocketOrderCreation;
} else {
  // If running in browser, just call the function
  testShiprocketOrderCreation();
}
