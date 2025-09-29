# 🚀 Frontend Integration TODO - Apple Sign In + Cart/Wishlist Fix

## 🎯 **ISSUE SUMMARY**
- ✅ Apple Sign In works (Firebase authentication successful)
- ✅ Backend JWT token generation works
- ❌ Frontend not storing/sending JWT tokens properly
- ❌ Frontend sending wrong size/SKU data to cart/wishlist APIs

## 📋 **FRONTEND TODO CHECKLIST**

### **STEP 1: Fix Apple Sign In Token Storage** 🔐

**File to update**: `appleAuthService.js` (or wherever you handle backend authentication)

```javascript
// ✅ TODO: After successful Apple Sign In, store the JWT token
const authenticateWithBackend = async (firebaseUser, idToken) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/login/firebase`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: idToken })
    });

    const data = await response.json();
    
    if (data.success) {
      // 🎯 CRITICAL: Store these tokens
      await AsyncStorage.setItem('userToken', data.data.token);
      await AsyncStorage.setItem('userData', JSON.stringify(data.data.user));
      
      console.log('✅ Token stored successfully');
      return data.data;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('❌ Backend authentication failed:', error);
    throw error;
  }
};
```

### **STEP 2: Update API Service to Include Auth Headers** 🔗

**File to update**: `apiService.js` (or your main API handler)

```javascript
// ✅ TODO: Add function to get stored token
const getAuthToken = async () => {
  try {
    return await AsyncStorage.getItem('userToken');
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

// ✅ TODO: Update your API request function
const makeAuthenticatedRequest = async (method, endpoint, data = null) => {
  try {
    const token = await getAuthToken();
    
    const headers = {
      'Content-Type': 'application/json',
    };
    
    // 🎯 CRITICAL: Add Authorization header for protected endpoints
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const config = {
      method: method,
      headers: headers,
    };
    
    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      config.body = JSON.stringify(data);
    }
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const responseData = await response.json();
    
    // Handle token expiration
    if (response.status === 401) {
      await AsyncStorage.multiRemove(['userToken', 'userData']);
      // Redirect to login if needed
    }
    
    return responseData;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};
```

### **STEP 3: Fix Cart Integration** 🛒

**File to update**: Your cart service/component (e.g., `CartService.js`, `BagContext.js`)

```javascript
// ✅ TODO: Use correct data format for cart
const addToCart = async (item, selectedSize) => {
  try {
    // 🎯 CRITICAL: Find exact size variant from item data
    const sizeVariant = item.sizes.find(s => s.size === selectedSize);
    
    if (!sizeVariant) {
      throw new Error(`Size ${selectedSize} not available`);
    }

    // 🎯 CRITICAL: Use exact data structure
    const requestData = {
      itemId: item._id,           // Use item._id (MongoDB ObjectId)
      size: sizeVariant.size,     // Exact size from item.sizes
      sku: sizeVariant.sku,       // Exact SKU from item.sizes
      quantity: 1
    };

    console.log('🛒 Adding to cart:', requestData);

    // 🎯 CRITICAL: Use authenticated request with token
    const response = await makeAuthenticatedRequest('POST', '/api/cart/', requestData);
    
    if (response.success) {
      console.log('✅ Added to cart successfully');
      return response;
    } else {
      throw new Error(response.message);
    }
  } catch (error) {
    console.error('❌ Add to cart failed:', error);
    throw error;
  }
};
```

### **STEP 4: Fix Wishlist Integration** ❤️

**File to update**: Your wishlist service/component

```javascript
// ✅ TODO: Use correct data format for wishlist
const addToWishlist = async (item) => {
  try {
    // 🎯 CRITICAL: Use exact data structure
    const requestData = {
      itemId: item._id  // Use item._id (MongoDB ObjectId)
    };

    console.log('❤️ Adding to wishlist:', requestData);

    // 🎯 CRITICAL: Use authenticated request with token
    const response = await makeAuthenticatedRequest('POST', '/api/wishlist/add', requestData);
    
    if (response.success) {
      console.log('✅ Added to wishlist successfully');
      return response;
    } else {
      throw new Error(response.message);
    }
  } catch (error) {
    console.error('❌ Add to wishlist failed:', error);
    throw error;
  }
};
```

### **STEP 5: Update Size Selection Logic** 📏

**File to update**: Your product component where users select sizes

```javascript
// ✅ TODO: Ensure size selection uses exact values from item data
const ProductComponent = ({ item }) => {
  const [selectedSize, setSelectedSize] = useState(null);

  const handleSizeSelection = (size) => {
    // 🎯 CRITICAL: Validate size exists in item
    const sizeVariant = item.sizes.find(s => s.size === size);
    if (sizeVariant && sizeVariant.stock > 0) {
      setSelectedSize(size);
    }
  };

  const handleAddToCart = async () => {
    if (!selectedSize) {
      Alert.alert('Please select a size');
      return;
    }

    try {
      await addToCart(item, selectedSize);
      Alert.alert('Success', 'Item added to cart!');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  // 🎯 CRITICAL: Render sizes from item.sizes array
  return (
    <View>
      <Text>{item.productName}</Text>
      
      {/* Size Selection */}
      <View>
        {item.sizes.map((sizeVariant, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => handleSizeSelection(sizeVariant.size)}
            disabled={sizeVariant.stock <= 0}
          >
            <Text>
              {sizeVariant.size} 
              {sizeVariant.stock <= 0 && ' (Out of Stock)'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <TouchableOpacity onPress={handleAddToCart}>
        <Text>Add to Cart</Text>
      </TouchableOpacity>
      
      <TouchableOpacity onPress={() => addToWishlist(item)}>
        <Text>Add to Wishlist</Text>
      </TouchableOpacity>
    </View>
  );
};
```

### **STEP 6: Add Debug Logging** 🔍

**Files to update**: All components that make API calls

```javascript
// ✅ TODO: Add these debug logs to troubleshoot
console.log('🔍 Token check:', await AsyncStorage.getItem('userToken') ? 'EXISTS' : 'MISSING');
console.log('🔍 Item structure:', { id: item._id, sizes: item.sizes });
console.log('🔍 Request data:', requestData);
console.log('🔍 API response:', response);
```

## 🔧 **TESTING CHECKLIST**

After making the changes, test in this order:

### **Test 1: Apple Sign In** ✅
- [ ] Apple Sign In works
- [ ] Check AsyncStorage has `userToken` stored
- [ ] Check console shows "✅ Token stored successfully"

### **Test 2: Cart** 🛒
- [ ] Select a size from the product
- [ ] Click "Add to Cart"
- [ ] Check console shows "🔐 Making authenticated request"
- [ ] Should see success message, not "Login Required"

### **Test 3: Wishlist** ❤️
- [ ] Click "Add to Wishlist" 
- [ ] Check console shows "🔐 Making authenticated request"
- [ ] Should see success message, not "Login Required"

## 🚨 **CRITICAL DATA FORMATS**

### **Cart Request Must Use:**
```json
{
  "itemId": "68da56fc0561b958f6694e39",
  "size": "M",
  "sku": "SKU050", 
  "quantity": 1
}
```

### **Wishlist Request Must Use:**
```json
{
  "itemId": "68da56fc0561b958f6694e39"
}
```

### **Auth Header Must Include:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

## ✅ **SUCCESS CRITERIA**

When complete, you should see:
- ✅ Apple Sign In works and stores JWT token
- ✅ "🔐 Making authenticated request" in console logs
- ✅ Cart/Wishlist APIs return success responses
- ✅ No more "Login Required" dialogs
- ✅ Items successfully added to cart/wishlist

## 📞 **SUPPORT**

If you get stuck on any step:
1. Check console logs for error messages
2. Verify token is stored: `console.log(await AsyncStorage.getItem('userToken'))`
3. Verify item structure: `console.log(item.sizes)`
4. Check API response format matches expected structure

---

**🎯 Priority Order**: Complete Steps 1-2 first (authentication), then Steps 3-4 (cart/wishlist), then Step 5 (UI), then Step 6 (debugging).
