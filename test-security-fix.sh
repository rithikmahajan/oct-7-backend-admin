#!/bin/bash

echo "🔒 Testing SECURE Firebase OTP Authentication"
echo "=============================================="
echo ""

echo "🎯 Testing the FIXED authentication controller"
echo "This test verifies that OTP verification is now REQUIRED"
echo ""

# Test 1: Missing parameters should fail
echo "📝 Test 1: Missing Parameters (Should FAIL)"
curl -X POST https://yoraa.in.net/api/auth/verifyFirebaseOtp \
  -H "Content-Type: application/json" \
  -d '{}' \
  -s | jq -r '.message' | head -1
echo ""

# Test 2: Invalid OTP should fail
echo "📝 Test 2: Invalid OTP (Should FAIL)"
curl -X POST https://yoraa.in.net/api/auth/verifyFirebaseOtp \
  -H "Content-Type: application/json" \
  -d '{
    "verificationId": "invalid123",
    "otp": "000000",
    "phoneNumber": "+917006114695"
  }' \
  -s | jq -r '.message' | head -1
echo ""

# Test 3: Non-admin phone should fail
echo "📝 Test 3: Non-Admin Phone (Should FAIL)"
curl -X POST https://yoraa.in.net/api/auth/verifyFirebaseOtp \
  -H "Content-Type: application/json" \
  -d '{
    "verificationId": "test123",
    "otp": "123456",
    "phoneNumber": "+919876543210"
  }' \
  -s | jq -r '.message' | head -1
echo ""

echo "✅ Security Tests Complete!"
echo ""
echo "🎯 Expected Results:"
echo "✅ All tests should FAIL with appropriate error messages"
echo "✅ No unauthorized authentication should be allowed"
echo "✅ Only valid OTP + admin phone should succeed"
echo ""
echo "🚀 Ready for Real Testing:"
echo "1. Visit: https://yoraa.in.net"
echo "2. Enter: 7006114695"
echo "3. Complete reCAPTCHA"
echo "4. Wait for real SMS (or use test number from Firebase Console)"
echo "5. Enter OTP code"
echo "6. Should get admin access"
