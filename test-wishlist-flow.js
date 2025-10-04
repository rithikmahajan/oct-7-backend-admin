// Guest User Wishlist & Cart Test Script
// This script demonstrates the complete guest user flow for wishlist and cart operations

const testGuestWishlistFlow = async () => {
    const sessionId = 'guest_' + Date.now(); // Simulate a guest session
    const baseURL = 'http://localhost:8001/api';
    
    console.log(`🧪 Testing Guest Wishlist Flow with sessionId: ${sessionId}`);
    
    try {
        // Step 1: Get available items to test with
        console.log('\n1️⃣ Fetching available items...');
        const itemsResponse = await fetch(`${baseURL}/items`);
        const itemsData = await itemsResponse.json();
        
        if (!itemsData.success || !itemsData.data || itemsData.data.length === 0) {
            throw new Error('No items found to test with');
        }
        
        const testItem = itemsData.data[0];
        console.log(`✅ Found test item: ${testItem.name} (ID: ${testItem._id})`);
        
        // Step 2: Add item to guest wishlist
        console.log('\n2️⃣ Adding item to guest wishlist...');
        const addToWishlistResponse = await fetch(`${baseURL}/wishlist/add`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                itemId: testItem._id,
                sessionId: sessionId
            })
        });
        
        const wishlistAddData = await addToWishlistResponse.json();
        console.log('Wishlist Add Response:', wishlistAddData);
        
        // Step 3: Get guest wishlist
        console.log('\n3️⃣ Getting guest wishlist...');
        const getWishlistResponse = await fetch(`${baseURL}/wishlist?sessionId=${sessionId}`);
        const wishlistData = await getWishlistResponse.json();
        console.log('Wishlist Data:', wishlistData);
        
        // Step 4: Move item from wishlist to cart
        console.log('\n4️⃣ Moving item from wishlist to cart...');
        const moveToCartData = {
            itemId: testItem._id,
            sessionId: sessionId,
            size: testItem.sizes && testItem.sizes[0] ? testItem.sizes[0].size : 'M',
            quantity: 1
        };
        
        const moveToCartResponse = await fetch(`${baseURL}/wishlist/move-to-cart`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(moveToCartData)
        });
        
        const moveToCartResult = await moveToCartResponse.json();
        console.log('Move to Cart Response:', moveToCartResult);
        
        // Step 5: Verify item is in cart
        console.log('\n5️⃣ Verifying item is in cart...');
        const getCartResponse = await fetch(`${baseURL}/cart/user?sessionId=${sessionId}`);
        const cartData = await getCartResponse.json();
        console.log('Cart Data:', cartData);
        
        // Step 6: Verify item is removed from wishlist
        console.log('\n6️⃣ Verifying item is removed from wishlist...');
        const getWishlistAfterResponse = await fetch(`${baseURL}/wishlist?sessionId=${sessionId}`);
        const wishlistAfterData = await getWishlistAfterResponse.json();
        console.log('Wishlist After Move:', wishlistAfterData);
        
        console.log('\n✅ Guest wishlist flow test completed successfully!');
        
    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
    }
};

// Test for authenticated user
const testAuthenticatedWishlistFlow = async (authToken) => {
    console.log('\n🔐 Testing Authenticated User Wishlist Flow...');
    
    const baseURL = 'http://localhost:8001/api';
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
    };
    
    try {
        // Get available items
        const itemsResponse = await fetch(`${baseURL}/items`);
        const itemsData = await itemsResponse.json();
        const testItem = itemsData.data[0];
        
        // Add to wishlist
        const addToWishlistResponse = await fetch(`${baseURL}/wishlist/add`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ itemId: testItem._id })
        });
        
        const wishlistAddData = await addToWishlistResponse.json();
        console.log('Auth Wishlist Add:', wishlistAddData);
        
        // Move to cart
        const moveToCartResponse = await fetch(`${baseURL}/wishlist/move-to-cart`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                itemId: testItem._id,
                size: testItem.sizes && testItem.sizes[0] ? testItem.sizes[0].size : 'M',
                quantity: 1
            })
        });
        
        const moveToCartResult = await moveToCartResponse.json();
        console.log('Auth Move to Cart:', moveToCartResult);
        
        console.log('✅ Authenticated user flow test completed!');
        
    } catch (error) {
        console.error('❌ Authenticated test failed:', error.message);
    }
};

// Export for use in Node.js or run directly
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { testGuestWishlistFlow, testAuthenticatedWishlistFlow };
} else {
    // Run tests if in browser
    testGuestWishlistFlow();
}
