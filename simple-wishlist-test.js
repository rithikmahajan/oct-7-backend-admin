// Simple API Test for Wishlist Routes
const fetch = require('node-fetch'); // You might need to install this: npm install node-fetch

const API_BASE = 'http://localhost:8001/api';

async function testWishlistRoutes() {
    console.log('🧪 Testing Wishlist Routes...\n');
    
    try {
        // Test 1: Check if routes exist (should return method errors rather than 404)
        console.log('1️⃣ Testing route existence...');
        
        const routes = [
            '/wishlist/add',
            '/wishlist/move-to-cart', 
            '/wishlist/move-all-to-cart'
        ];
        
        for (const route of routes) {
            try {
                const response = await fetch(`${API_BASE}${route}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({})
                });
                
                const result = await response.json();
                console.log(`✅ ${route}: ${response.status} - ${result.message || 'OK'}`);
                
            } catch (error) {
                console.log(`❌ ${route}: ${error.message}`);
            }
        }
        
        // Test 2: Get wishlist (should work without items)
        console.log('\n2️⃣ Testing GET wishlist...');
        const getResponse = await fetch(`${API_BASE}/wishlist?sessionId=test123`);
        const getResult = await getResponse.json();
        console.log(`GET /wishlist: ${getResponse.status} - ${getResult.message}`);
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

// Run the test
if (require.main === module) {
    testWishlistRoutes();
}

module.exports = { testWishlistRoutes };
