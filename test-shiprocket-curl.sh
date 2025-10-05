#!/bin/bash

# Comprehensive Shiprocket Authentication Test Script
echo "🚀 Shiprocket Authentication Comprehensive Test"
echo "============================================================"

# Test 1: Direct Shiprocket API Login
echo -e "\n🔐 Test 1: Direct Shiprocket API Login"
echo "---------------------------------------"

login_response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST \
  "https://apiv2.shiprocket.in/v1/external/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "contact@yoraa.in",
    "password": "R@2727thik"
  }')

http_code=$(echo $login_response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
response_body=$(echo $login_response | sed -e 's/HTTPSTATUS:.*//g')

echo "📊 Status Code: $http_code"

if [ "$http_code" = "200" ]; then
    echo "✅ Login: SUCCESSFUL"
    # Extract token using jq if available, otherwise use basic parsing
    if command -v jq &> /dev/null; then
        token=$(echo $response_body | jq -r '.token')
        echo "🎫 Token: ${token:0:30}..."
        echo "👤 User ID: $(echo $response_body | jq -r '.id')"
        echo "🏢 Company ID: $(echo $response_body | jq -r '.company_id')"
    else
        echo "📝 Response: $response_body"
        # Basic token extraction without jq
        token=$(echo $response_body | grep -o '"token":"[^"]*' | cut -d'"' -f4)
        echo "🎫 Token: ${token:0:30}..."
    fi
    
    # Test 2: Token validation with profile request
    echo -e "\n🔍 Test 2: Token Validation"
    echo "----------------------------"
    
    profile_response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET \
      "https://apiv2.shiprocket.in/v1/external/settings/company/pickup" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $token")
    
    profile_http_code=$(echo $profile_response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    
    echo "📊 Profile Status Code: $profile_http_code"
    
    if [ "$profile_http_code" = "200" ]; then
        echo "✅ Token Validation: SUCCESSFUL"
    else
        echo "❌ Token Validation: FAILED"
    fi
    
    # Test 3: Backend API Authentication
    echo -e "\n🖥️  Test 3: Backend API Authentication"
    echo "---------------------------------------"
    
    backend_response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST \
      "http://localhost:8001/api/orders/shiprocket/auth" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdXRoUHJvdmlkZXIiOiJlbWFpbCIsImxhc3RMb2dpbkF0IjpudWxsLCJwcmVmZXJyZWRDb3VudHJ5IjoiSU4iLCJwcmVmZXJyZWRDdXJyZW5jeSI6IklOUiIsImxvY2F0aW9uVXBkYXRlZEF0IjpudWxsLCJfaWQiOiI2OGNkNzFmM2YzMWViNWQ3MmE2YzhlMjUiLCJuYW1lIjoiQWRtaW4gVXNlciIsInBoTm8iOiI3MDA2MTE0Njk1IiwiaXNWZXJpZmllZCI6dHJ1ZSwiaXNBZG1pbiI6dHJ1ZSwiZW1haWwiOiJyaXRoaWttYWhhajcyQGdtYWlsLmNvbSIsImNyZWF0ZWRBdCI6IjIwMjQtMTAtMDhUMDY6NDY6MjcuNDM5WiIsInVwZGF0ZWRBdCI6IjIwMjQtMTAtMDhUMDY6NDY6MjcuNDM5WiIsIl9fdiI6MCwiaWF0IjoxNzI5MDAzODc5LCJleHAiOjE3MzE1OTU4Nzl9.Yh-4XZfuSdIUMJFOlEyO_wd5oqWnj7mxZe9qAXCc2jI")
    
    backend_http_code=$(echo $backend_response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    backend_body=$(echo $backend_response | sed -e 's/HTTPSTATUS:.*//g')
    
    echo "📊 Backend Status Code: $backend_http_code"
    
    if [ "$backend_http_code" = "200" ]; then
        echo "✅ Backend Authentication: SUCCESSFUL"
        echo "📝 Backend Response: $backend_body"
    else
        echo "❌ Backend Authentication: FAILED"
        echo "📝 Error Response: $backend_body"
    fi
    
    # Test 4: Logout functionality
    echo -e "\n🚪 Test 4: Logout Functionality"
    echo "--------------------------------"
    
    logout_response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST \
      "https://apiv2.shiprocket.in/v1/external/auth/logout" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $token")
    
    logout_http_code=$(echo $logout_response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    
    echo "📊 Logout Status Code: $logout_http_code"
    
    if [ "$logout_http_code" = "202" ] || [ "$logout_http_code" = "200" ]; then
        echo "✅ Logout: SUCCESSFUL"
    else
        echo "❌ Logout: FAILED"
    fi
    
else
    echo "❌ Login: FAILED"
    echo "📝 Error Response: $response_body"
fi

echo -e "\n============================================================"
echo "🏁 Authentication Test Complete!"

echo -e "\n📋 Summary:"
echo "• Shiprocket Direct Login: $([ "$http_code" = "200" ] && echo "✅ WORKING" || echo "❌ FAILED")"
echo "• Token Validation: $([ "$profile_http_code" = "200" ] && echo "✅ WORKING" || echo "❌ FAILED")"
echo "• Backend Integration: $([ "$backend_http_code" = "200" ] && echo "✅ WORKING" || echo "❌ FAILED")"
echo "• Logout Functionality: $([ "$logout_http_code" = "202" ] || [ "$logout_http_code" = "200" ] && echo "✅ WORKING" || echo "❌ FAILED")"

echo -e "\n💡 Curl Commands Used:"
echo "1. Login: curl -X POST https://apiv2.shiprocket.in/v1/external/auth/login"
echo "2. Profile: curl -X GET https://apiv2.shiprocket.in/v1/external/settings/company/pickup"
echo "3. Backend: curl -X POST http://localhost:8001/api/orders/shiprocket/auth"
echo "4. Logout: curl -X POST https://apiv2.shiprocket.in/v1/external/auth/logout"
