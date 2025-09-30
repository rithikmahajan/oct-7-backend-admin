# 🔧 Frontend SKU Implementation Guide

**For Frontend React Native App Developers**

This guide provides step-by-step instructions to implement SKU functionality in the React Native app to resolve the payment integration issues and ensure proper cart management.

---

## 🚨 **Critical Issue Resolution**

### **Problem**
The payment flow is failing with error:
```
Invalid SKU undefined for item 68da56fc0561b958f6694e27
```

### **Root Cause**
- Cart items don't have valid SKU values when sent to backend
- Frontend cart management doesn't handle SKU validation
- Missing SKU fallback logic in cart operations

### **Solution Overview**
Implement proper SKU handling in cart management, product display, and checkout flow with intelligent fallback mechanisms.

---

## 📱 **Required Frontend Changes**

### **1. Cart Management Updates**

#### **File: `src/contexts/BagContext.js` (or wherever cart context is managed)**

Add SKU handling to cart operations:

```javascript
// Enhanced cart item structure
const addToBag = (item, selectedSize, quantity = 1) => {
  try {
    // Find size variant with proper SKU handling
    const sizeVariant = findSizeVariant(item.sizes, null, selectedSize);
    
    if (!sizeVariant) {
      Alert.alert('Error', 'Selected size is not available');
      return false;
    }

    const cartItem = {
      id: `${item._id || item.id}-${sizeVariant.sku || sizeVariant.size}`,
      item: item,
      itemId: item._id || item.id,
      sku: sizeVariant.sku || generateFallbackSKU(item, sizeVariant),
      size: selectedSize,
      sizeName: selectedSize,
      quantity: quantity,
      price: sizeVariant.regularPrice || sizeVariant.salePrice || item.price || 0,
      regularPrice: sizeVariant.regularPrice || item.price || 0,
      salePrice: sizeVariant.salePrice || item.price || 0,
      // Include additional size variant data for backend compatibility
      sizeVariant: sizeVariant
    };

    // Validation before adding to cart
    if (!cartItem.sku || cartItem.sku === 'undefined') {
      console.warn('⚠️ Adding item to cart without valid SKU:', cartItem);
      cartItem.sku = generateFallbackSKU(item, sizeVariant);
    }

    console.log('✅ Adding to cart with valid SKU:', cartItem.sku);
    
    setBagItems(prevItems => {
      const existingItemIndex = prevItems.findIndex(
        cartItem => cartItem.itemId === item._id && cartItem.sku === cartItem.sku
      );
      
      if (existingItemIndex > -1) {
        // Update existing item
        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex].quantity += quantity;
        return updatedItems;
      } else {
        // Add new item
        return [...prevItems, cartItem];
      }
    });

    return true;
  } catch (error) {
    console.error('Error adding to cart:', error);
    Alert.alert('Error', 'Failed to add item to cart');
    return false;
  }
};

// Utility function to find size variant with fallback logic
const findSizeVariant = (sizes, sku, sizeName) => {
  if (!Array.isArray(sizes) || sizes.length === 0) return null;
  
  // First, try to find by exact SKU match
  if (sku && sku !== 'undefined') {
    const variant = sizes.find(size => size.sku === sku);
    if (variant) return variant;
  }
  
  // If no SKU match and size name provided, try to find by size name
  if (sizeName) {
    const variant = sizes.find(size => size.size === sizeName);
    if (variant) return variant;
  }
  
  // If still no match, try to find first available size with stock > 0
  const availableVariant = sizes.find(size => (size.stock || size.quantity || 0) > 0);
  if (availableVariant) return availableVariant;
  
  // Last resort: return first size
  return sizes[0] || null;
};

// Generate fallback SKU if none exists
const generateFallbackSKU = (item, sizeVariant) => {
  const timestamp = Date.now();
  const itemName = (item.productName || item.name || 'ITEM').toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 8);
  const sizeName = (sizeVariant.size || 'SIZE').toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 4);
  return `${itemName}-${sizeName}-${timestamp}`;
};
```

### **2. Product Detail Screen Updates**

#### **File: `src/screens/ProductDetailScreen.js` (or similar)**

Ensure size selection includes proper SKU handling:

```javascript
const handleSizeSelection = (selectedSize) => {
  setSelectedSize(selectedSize);
  
  // Find and validate size variant
  const sizeVariant = findSizeVariant(product.sizes, null, selectedSize);
  
  if (sizeVariant) {
    // Update displayed price and availability
    setDisplayPrice(sizeVariant.regularPrice || sizeVariant.salePrice || product.price || 0);
    setAvailableStock(sizeVariant.stock || sizeVariant.quantity || 0);
    setSelectedSKU(sizeVariant.sku || generateFallbackSKU(product, sizeVariant));
    
    console.log('📦 Size selected:', {
      size: selectedSize,
      sku: sizeVariant.sku,
      stock: sizeVariant.stock || sizeVariant.quantity || 0,
      price: sizeVariant.regularPrice || sizeVariant.salePrice
    });
  } else {
    console.warn('⚠️ Size variant not found for:', selectedSize);
  }
};

const handleAddToCart = () => {
  if (!selectedSize) {
    Alert.alert('Size Required', 'Please select a size before adding to cart');
    return;
  }
  
  const success = addToBag(product, selectedSize, quantity);
  if (success) {
    Alert.alert('Added to Cart', `${product.productName} (${selectedSize}) added to your cart`);
  }
};
```

### **3. Checkout Flow Updates**

#### **File: `src/screens/bag.js` (your current checkout screen)**

Update the checkout process to handle SKU validation:

```javascript
// Enhanced cart item formatting for checkout
const createRazorpayOrder = useCallback(async () => {
  try {
    // ... existing validation code ...

    // Enhanced cart formatting with comprehensive SKU handling
    const formattedCart = bagItems.map((bagItem, index) => {
      let itemId, sku, sizeName;
      
      // Handle different cart item structures
      if (bagItem.item) {
        itemId = bagItem.item._id || bagItem.item.id;
        sizeName = bagItem.size || bagItem.sizeName;
        
        // Find size variant for accurate SKU
        const sizeVariant = findSizeVariant(bagItem.item.sizes, bagItem.sku, sizeName);
        sku = sizeVariant?.sku || bagItem.sku;
      } else {
        itemId = bagItem._id || bagItem.id || bagItem.itemId;
        sizeName = bagItem.size || bagItem.sizeName;
        sku = bagItem.sku;
      }
      
      // SKU validation and fallback
      if (!sku || sku === 'undefined' || sku.trim() === '') {
        console.warn(`⚠️ Missing SKU for item ${itemId}, generating fallback`);
        sku = generateFallbackSKU({ 
          productName: bagItem.item?.productName || bagItem.productName || 'Product',
          _id: itemId 
        }, { 
          size: sizeName || 'OneSize' 
        });
      }
      
      console.log(`🛒 Cart item ${index + 1}:`, {
        itemId,
        sku,
        sizeName,
        quantity: bagItem.quantity,
        hasNestedItem: !!bagItem.item
      });
      
      return {
        itemId: itemId,
        sku: sku,
        size: sizeName || 'OneSize',
        quantity: Number(bagItem.quantity) || 1
      };
    });

    // Validate all cart items have required fields
    const invalidItems = formattedCart.filter(item => 
      !item.itemId || !item.sku || item.sku === 'undefined'
    );
    
    if (invalidItems.length > 0) {
      console.error('❌ Invalid cart items found:', invalidItems);
      Alert.alert(
        'Cart Error', 
        'Some items in your cart are invalid. Please remove and re-add them.'
      );
      return;
    }

    console.log('📤 Sending validated cart to backend:', formattedCart);

    // ... rest of existing checkout code ...
    
  } catch (error) {
    console.error('❌ Error in checkout:', error);
    // ... existing error handling ...
  }
}, [bagItems, selectedAddress, initializeRazorpayPayment]);
```

### **4. Cart Display Updates**

#### **File: `src/components/CartItem.js` (or wherever cart items are displayed)**

Add SKU information to cart item display for debugging:

```javascript
const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  return (
    <View style={styles.cartItem}>
      {/* ... existing cart item UI ... */}
      
      {/* Debug info - remove in production */}
      {__DEV__ && (
        <View style={styles.debugInfo}>
          <Text style={styles.debugText}>
            SKU: {item.sku || 'MISSING'} | Size: {item.size || 'N/A'}
          </Text>
        </View>
      )}
      
      {/* Show warning if SKU is missing */}
      {(!item.sku || item.sku === 'undefined') && (
        <View style={styles.warningContainer}>
          <Text style={styles.warningText}>
            ⚠️ This item may need to be re-added to your cart
          </Text>
        </View>
      )}
    </View>
  );
};
```

### **5. API Service Updates**

#### **File: `src/services/apiService.js` (or similar)**

Add request logging for debugging:

```javascript
// Enhanced API service with better error handling
const post = async (endpoint, data, headers = {}) => {
  try {
    console.log('📤 API Request:', {
      endpoint,
      method: 'POST',
      dataKeys: Object.keys(data),
      // Log cart structure for payment endpoints
      ...(endpoint.includes('razorpay') && data.cart ? {
        cartItems: data.cart.length,
        cartSKUs: data.cart.map(item => ({ itemId: item.itemId, sku: item.sku }))
      } : {})
    });

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers
      },
      body: JSON.stringify(data)
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error('❌ API Error Response:', {
        status: response.status,
        endpoint,
        error: responseData
      });
      throw new Error(`HTTP ${response.status}: ${responseData.error || responseData.message || 'Request failed'}`);
    }

    return responseData;
  } catch (error) {
    console.error('❌ API Request Failed:', error);
    throw error;
  }
};
```

---

## 🛠 **Utility Functions to Add**

Create a new file `src/utils/skuUtils.js`:

```javascript
/**
 * Utility functions for SKU handling in React Native app
 */

// Find size variant with intelligent fallback
export const findSizeVariant = (sizes, sku, sizeName) => {
  if (!Array.isArray(sizes) || sizes.length === 0) return null;
  
  // First, try to find by exact SKU match
  if (sku && sku !== 'undefined' && sku.trim() !== '') {
    const variant = sizes.find(size => size.sku === sku);
    if (variant) return variant;
  }
  
  // If no SKU match and size name provided, try to find by size name
  if (sizeName) {
    const variant = sizes.find(size => size.size === sizeName);
    if (variant) return variant;
  }
  
  // If still no match, try to find first available size with stock > 0
  const availableVariant = sizes.find(size => (size.stock || size.quantity || 0) > 0);
  if (availableVariant) return availableVariant;
  
  // Last resort: return first size
  return sizes[0] || null;
};

// Generate fallback SKU for items missing one
export const generateFallbackSKU = (item, sizeVariant) => {
  const timestamp = Date.now();
  const itemName = (item.productName || item.name || 'ITEM')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .substring(0, 8);
  const sizeName = (sizeVariant.size || 'SIZE')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .substring(0, 4);
  return `${itemName}-${sizeName}-${timestamp}`;
};

// Validate SKU format
export const isValidSKU = (sku) => {
  if (!sku || typeof sku !== 'string') return false;
  const trimmedSKU = sku.trim();
  return trimmedSKU !== '' && trimmedSKU !== 'undefined' && trimmedSKU !== 'null' && trimmedSKU.length >= 3;
};

// Validate cart item before checkout
export const validateCartItem = (cartItem) => {
  const errors = [];
  
  if (!cartItem.itemId) errors.push('Missing item ID');
  if (!isValidSKU(cartItem.sku)) errors.push('Invalid or missing SKU');
  if (!cartItem.quantity || cartItem.quantity < 1) errors.push('Invalid quantity');
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Validate entire cart before checkout
export const validateCart = (cartItems) => {
  const results = cartItems.map((item, index) => ({
    index,
    ...validateCartItem(item)
  }));
  
  const invalidItems = results.filter(result => !result.isValid);
  
  return {
    isValid: invalidItems.length === 0,
    invalidItems,
    totalItems: cartItems.length
  };
};
```

---

## 🧪 **Testing & Validation**

### **1. Cart Testing**

Add these debug functions to test cart functionality:

```javascript
// Debug function - add to your cart context or main app
const debugCart = () => {
  console.log('🛒 Cart Debug Info:');
  bagItems.forEach((item, index) => {
    console.log(`Item ${index + 1}:`, {
      itemId: item.itemId || item._id || item.id,
      sku: item.sku,
      size: item.size || item.sizeName,
      quantity: item.quantity,
      hasValidSKU: isValidSKU(item.sku),
      hasNestedItem: !!item.item
    });
  });
};

// Call this function before checkout to verify cart state
const preCheckoutValidation = () => {
  const validation = validateCart(bagItems);
  
  if (!validation.isValid) {
    console.error('❌ Cart validation failed:', validation.invalidItems);
    Alert.alert(
      'Cart Issues Found',
      `${validation.invalidItems.length} items in your cart have issues. Please check the cart and try again.`
    );
    return false;
  }
  
  console.log('✅ Cart validation passed for', validation.totalItems, 'items');
  return true;
};
```

### **2. Checkout Testing**

Before calling `createRazorpayOrder`, add validation:

```javascript
const handleCheckout = () => {
  // Validate cart before proceeding
  if (!preCheckoutValidation()) {
    return;
  }
  
  // ... existing checkout code ...
  createRazorpayOrder();
};
```

---

## 🚨 **Critical Implementation Notes**

### **1. Data Structure Compatibility**

Your current cart items might have nested structure like:
```javascript
{
  item: { _id: "...", sizes: [...] },
  size: "M",
  quantity: 1
}
```

The backend expects:
```javascript
{
  itemId: "...",
  sku: "...",
  quantity: 1
}
```

### **2. SKU Priority Logic**

1. **First Priority**: Use existing `item.sku` if valid
2. **Second Priority**: Find SKU from size variant in `item.sizes` array
3. **Third Priority**: Generate fallback SKU using product name + size + timestamp

### **3. Error Handling Strategy**

- **Development**: Show detailed error messages and logs
- **Production**: Show user-friendly messages, log details for debugging
- **Fallback**: Always provide fallback SKU generation
- **Validation**: Validate cart before every checkout attempt

---

## 📋 **Implementation Checklist**

### **Phase 1: Critical Fixes (Required for Payment to Work)**
- [ ] Update cart context to include proper SKU handling
- [ ] Add SKU validation in checkout flow
- [ ] Implement fallback SKU generation
- [ ] Add cart validation before payment
- [ ] Test payment flow with existing products

### **Phase 2: Enhanced User Experience**
- [ ] Add SKU debug information in development mode
- [ ] Implement cart item validation warnings
- [ ] Add better error messages for cart issues
- [ ] Test with various product and size combinations

### **Phase 3: Production Optimization**
- [ ] Remove debug logs and console statements
- [ ] Add analytics for cart abandonment due to SKU issues
- [ ] Implement automatic cart cleanup for invalid items
- [ ] Add user guidance for cart issues

---

## 🔧 **Quick Fix for Immediate Testing**

If you need a quick fix to test the payment flow immediately, add this to your checkout function:

```javascript
// TEMPORARY FIX - Add before sending cart to backend
const ensureValidCart = (cartItems) => {
  return cartItems.map((item, index) => {
    let itemId = item.itemId || item._id || item.id;
    let sku = item.sku;
    
    // Handle nested item structure
    if (item.item) {
      itemId = item.item._id || item.item.id;
      if (item.item.sizes && item.item.sizes.length > 0) {
        const sizeVariant = item.item.sizes.find(s => s.size === item.size) || item.item.sizes[0];
        sku = sizeVariant.sku;
      }
    }
    
    // Generate fallback SKU if missing
    if (!sku || sku === 'undefined') {
      sku = `FALLBACK-${itemId}-${Date.now()}-${index}`;
    }
    
    return {
      itemId,
      sku,
      quantity: Number(item.quantity) || 1
    };
  });
};

// Use in checkout:
const formattedCart = ensureValidCart(bagItems);
```

---

## 🆘 **Support & Debugging**

### **Common Issues & Solutions**

1. **"Invalid SKU undefined"**
   - **Cause**: Cart items don't have SKU values
   - **Fix**: Implement `findSizeVariant` and fallback SKU generation

2. **"Item not found"**
   - **Cause**: Invalid item IDs in cart
   - **Fix**: Validate item IDs and clean invalid cart items

3. **Payment fails silently**
   - **Cause**: Cart validation fails on backend
   - **Fix**: Add comprehensive cart validation before checkout

### **Debug Commands**

Add these to your app for debugging:

```javascript
// Debug cart state
console.log('Cart Debug:', bagItems.map(item => ({
  itemId: item.itemId || item._id,
  sku: item.sku,
  valid: isValidSKU(item.sku)
})));

// Debug checkout payload
console.log('Checkout Payload:', {
  amount: totalAmount,
  cartCount: formattedCart.length,
  cartItems: formattedCart
});
```

---

## 🎯 **Expected Results**

After implementing these changes:

1. ✅ **Payment flow works without SKU errors**
2. ✅ **Cart items have valid SKU values**
3. ✅ **Fallback logic handles edge cases**
4. ✅ **User gets clear error messages**
5. ✅ **Debug information available in development**

The payment integration should work seamlessly once these frontend changes are implemented!

---

**Last Updated**: September 30, 2025  
**Status**: Ready for Implementation  
**Priority**: HIGH - Required for payment functionality
