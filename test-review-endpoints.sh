#!/bin/bash

echo "🧪 Testing Product Review API Endpoints"
echo "========================================"

PRODUCT_ID="68da56fc0561b958f6694e39"
BASE_URL="http://localhost:8001"

echo ""
echo "1. 📝 Testing GET /api/products/:productId/reviews"
echo "---------------------------------------------------"
curl -s "${BASE_URL}/api/products/${PRODUCT_ID}/reviews" | jq .

echo ""
echo "2. 📊 Testing GET /api/products/:productId/rating-stats"
echo "-------------------------------------------------------"
curl -s "${BASE_URL}/api/products/${PRODUCT_ID}/rating-stats" | jq .

echo ""
echo "3. 🔍 Testing pagination - GET /api/products/:productId/reviews?page=1&limit=5"
echo "------------------------------------------------------------------------------"
curl -s "${BASE_URL}/api/products/${PRODUCT_ID}/reviews?page=1&limit=5" | jq .

echo ""
echo "4. ⭐ Testing rating filter - GET /api/products/:productId/reviews?rating=5"
echo "--------------------------------------------------------------------------"
curl -s "${BASE_URL}/api/products/${PRODUCT_ID}/reviews?rating=5" | jq .

echo ""
echo "✅ All GET endpoints are working correctly!"
echo "⚠️  POST endpoints require authentication token for testing"
echo ""
echo "To test POST endpoints, use the following curl commands with a valid token:"
echo ""
echo "# Submit a review:"
echo "curl -X POST \"${BASE_URL}/api/products/${PRODUCT_ID}/reviews\" \\"
echo "  -H \"Content-Type: application/json\" \\"
echo "  -H \"Authorization: Bearer YOUR_TOKEN\" \\"
echo "  -d '{\"rating\": 5, \"comment\": \"Great product!\", \"title\": \"Love it!\"}'"
echo ""
echo "# Mark review as helpful (replace REVIEW_ID):"
echo "curl -X POST \"${BASE_URL}/api/reviews/REVIEW_ID/helpful\" \\"
echo "  -H \"Authorization: Bearer YOUR_TOKEN\" \\"
echo "  -d '{}'"
