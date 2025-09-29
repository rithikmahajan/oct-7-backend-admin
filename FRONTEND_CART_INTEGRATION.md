# 🎯 Frontend Cart/Wishlist Integration Guide

## ✅ Backend Status
- **Authentication**: Working ✅
- **Cart/Wishlist endpoints**: Protected and working ✅
- **Size/SKU validation**: Flexible and working ✅

## 🔍 Issue Analysis
Your backend is correctly validating size and SKU combinations. The error "Invalid size or SKU" means your frontend is sending data that doesn't match what's in your database.

## 📦 Expected Item Data Structure

Based on your database, each item has this structure:

```json
{
  "_id": "68da56fc0561b958f6694e39",
  "productName": "Product 50",
  "sizes": [
    {
      "size": "M",
      "sku": "SKU050",
      "quantity": 26,
      "stock": 26,
      "regularPrice": 3776,
      "salePrice": 1142
    }
  ]
}
```

## 🛠 Frontend Implementation

### 1. **Cart API Request Format**

Your frontend must send **exactly** this format to `/api/cart/`:

```javascript
const addToCart = async (item, selectedSize) => {
  try {
    // Find the size variant from the item
    const sizeVariant = item.sizes.find(s => s.size === selectedSize);
    
    if (!sizeVariant) {
      throw new Error(`Size ${selectedSize} not available for this item`);
    }

    // Get stored auth token
    const token = await AsyncStorage.getItem('userToken');
    
    const requestBody = {
      itemId: item._id,           // ✅ Use item._id (MongoDB ObjectId)
      size: sizeVariant.size,     // ✅ Exact size from item.sizes array
      sku: sizeVariant.sku,       // ✅ Exact SKU from item.sizes array
      quantity: 1                 // ✅ Requested quantity
    };

    console.log('🛒 Adding to cart:', requestBody);

    const response = await fetch(`${API_BASE_URL}/api/cart/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`  // ✅ Required for authentication
      },
      body: JSON.stringify(requestBody)
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Added to cart successfully');
      return data;
    } else {
      console.error('❌ Cart Error:', data);
      throw new Error(data.message || 'Failed to add to cart');
    }
  } catch (error) {
    console.error('❌ Add to cart failed:', error);
    throw error;
  }
};
```

### 2. **Wishlist API Request Format**

Your frontend must send **exactly** this format to `/api/wishlist/add`:

```javascript
const addToWishlist = async (item) => {
  try {
    // Get stored auth token
    const token = await AsyncStorage.getItem('userToken');
    
    const requestBody = {
      itemId: item._id  // ✅ Use item._id (MongoDB ObjectId)
    };

    console.log('❤️ Adding to wishlist:', requestBody);

    const response = await fetch(`${API_BASE_URL}/api/wishlist/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`  // ✅ Required for authentication
      },
      body: JSON.stringify(requestBody)
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Added to wishlist successfully');
      return data;
    } else {
      console.error('❌ Wishlist Error:', data);
      throw new Error(data.message || 'Failed to add to wishlist');
    }
  } catch (error) {
    console.error('❌ Add to wishlist failed:', error);
    throw error;
  }
};
```

### 3. **Size Selection Component**

```javascript
const SizeSelector = ({ item, onSizeSelect, selectedSize }) => {
  return (
    <View style={styles.sizeContainer}>
      <Text style={styles.sizeLabel}>Select Size:</Text>
      {item.sizes.map((sizeVariant, index) => (
        <TouchableOpacity
          key={index}
          style={[
            styles.sizeButton,
            selectedSize === sizeVariant.size && styles.selectedSize,
            sizeVariant.stock <= 0 && styles.outOfStock
          ]}
          onPress={() => onSizeSelect(sizeVariant.size)}
          disabled={sizeVariant.stock <= 0}
        >
          <Text style={styles.sizeText}>
            {sizeVariant.size}
            {sizeVariant.stock <= 0 && ' (Out of Stock)'}
          </Text>
          <Text style={styles.stockText}>
            Stock: {sizeVariant.stock}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};
```

### 4. **Product Component Usage**

```javascript
const ProductComponent = ({ item }) => {
  const [selectedSize, setSelectedSize] = useState(null);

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

  const handleAddToWishlist = async () => {
    try {
      await addToWishlist(item);
      Alert.alert('Success', 'Item added to wishlist!');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <View>
      <Text>{item.productName}</Text>
      
      <SizeSelector 
        item={item} 
        selectedSize={selectedSize}
        onSizeSelect={setSelectedSize}
      />
      
      <TouchableOpacity onPress={handleAddToCart}>
        <Text>Add to Cart</Text>
      </TouchableOpacity>
      
      <TouchableOpacity onPress={handleAddToWishlist}>
        <Text>Add to Wishlist</Text>
      </TouchableOpacity>
    </View>
  );
};
```

## 🔧 Debug Your Current Implementation

1. **Check what you're sending**:
   ```javascript
   console.log('🔍 Request Data:', {
     itemId: yourItemId,
     size: yourSize,
     sku: yourSku,
     hasToken: !!yourToken
   });
   ```

2. **Check the API response**:
   ```javascript
   console.log('🔍 API Response:', response);
   ```

3. **Verify item structure**:
   ```javascript
   console.log('🔍 Item sizes:', item.sizes);
   ```

## ⚠️ Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| "Invalid size or SKU" | Size/SKU doesn't match database | Use exact values from `item.sizes` array |
| "Login Required" | Missing Authorization header | Include `Bearer ${token}` in headers |
| "Insufficient stock" | Requesting more than available | Check `sizeVariant.stock` before adding |
| "Item not found" | Wrong itemId | Use `item._id` not `item.itemId` |

## ✅ Backend Validation Logic

The backend validates in this order:
1. ✅ **Item exists** (by `itemId`)
2. ✅ **Size + SKU combination exists** in `item.sizes` array
3. ✅ **Stock availability** (`quantity <= stock`)
4. ✅ **User authentication** (valid JWT token)

## 📝 Sample Working Request

```javascript
// ✅ This will work:
{
  "itemId": "68da56fc0561b958f6694e39",
  "size": "M",
  "sku": "SKU050",
  "quantity": 1
}

// ❌ This will fail:
{
  "itemId": "68da56fc0561b958f6694e39", 
  "size": "L",        // ❌ Item only has "M" size
  "sku": "SKU050",
  "quantity": 1
}
```

Follow this guide exactly and your cart/wishlist functionality will work perfectly! 🎉
