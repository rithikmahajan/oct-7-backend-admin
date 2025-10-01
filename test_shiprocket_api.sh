#!/bin/bash

# 🧪 SHIPROCKET API TESTING SCRIPT
# Test all new Shiprocket endpoints

echo "🚀 Starting Shiprocket API Testing..."

# Configuration
BASE_URL="http://localhost:8000"
JWT_TOKEN="YOUR_JWT_TOKEN_HERE"  # Replace with actual JWT token
ORDER_ID="YOUR_ORDER_ID_HERE"    # Replace with actual order ID

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "📋 Testing Configuration:"
echo "Base URL: $BASE_URL"
echo "Order ID: $ORDER_ID"
echo ""

# Test 1: Check Serviceability
echo -e "${YELLOW}Test 1: Check Serviceability${NC}"
curl -X POST "$BASE_URL/api/orders/check-serviceability" \
  -H "Content-Type: application/json" \
  -d '{
    "pickupPincode": "560001",
    "deliveryPincode": "110001",
    "weight": 0.5
  }' | jq '.'
echo ""

# Test 2: Create Shiprocket Order
echo -e "${YELLOW}Test 2: Create Shiprocket Order${NC}"
curl -X POST "$BASE_URL/api/orders/create-shiprocket-order/$ORDER_ID" \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "pickupLocationId": "Primary"
  }' | jq '.'
echo ""

# Test 3: Generate AWB
echo -e "${YELLOW}Test 3: Generate AWB${NC}"
curl -X POST "$BASE_URL/api/orders/generate-awb/$ORDER_ID" \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "preferredCourier": "bluedart"
  }' | jq '.'
echo ""

# Test 4: Track Shipment
echo -e "${YELLOW}Test 4: Track Shipment by Order ID${NC}"
curl -X GET "$BASE_URL/api/orders/track-shipment/$ORDER_ID" \
  -H "Authorization: Bearer $JWT_TOKEN" | jq '.'
echo ""

# Test 5: Process Return AWB  
echo -e "${YELLOW}Test 5: Process Return AWB${NC}"
curl -X POST "$BASE_URL/api/orders/process-return-awb/$ORDER_ID" \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" | jq '.'
echo ""

# Test 6: Existing Shiprocket Auth
echo -e "${YELLOW}Test 6: Shiprocket Authentication${NC}"
curl -X POST "$BASE_URL/api/orders/shiprocket/auth" \
  -H "Content-Type: application/json" | jq '.'
echo ""

echo -e "${GREEN}✅ Testing Complete!${NC}"
echo ""
echo "📝 Manual Testing Instructions:"
echo "1. Replace YOUR_JWT_TOKEN_HERE with a valid JWT token"
echo "2. Replace YOUR_ORDER_ID_HERE with a valid order ID"
echo "3. Ensure the backend server is running on port 8000"
echo "4. Install jq for JSON formatting: brew install jq"
echo ""
echo "🔧 Quick Setup Commands:"
echo "chmod +x test_shiprocket_api.sh"
echo "./test_shiprocket_api.sh"
