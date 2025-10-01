# 🧪 Search API Testing Script

## Quick Testing Commands

Use these curl commands to test the search API endpoints:

### 1. Basic Search Test
```bash
curl -X GET "http://localhost:8080/api/items/search?query=shirt" \
  -H "Content-Type: application/json"
```

### 2. Multi-word Search Test
```bash
curl -X GET "http://localhost:8080/api/items/search?query=nike%20air" \
  -H "Content-Type: application/json"
```

### 3. Empty Query Error Test
```bash
curl -X GET "http://localhost:8080/api/items/search?query=" \
  -H "Content-Type: application/json"
```

### 4. Missing Parameter Error Test
```bash
curl -X GET "http://localhost:8080/api/items/search" \
  -H "Content-Type: application/json"
```

### 5. Special Characters Test
```bash
curl -X GET "http://localhost:8080/api/items/search?query=t-shirt%20100%25" \
  -H "Content-Type: application/json"
```

## Expected Response Format

### Successful Response
```json
{
  "data": [
    {
      "id": "string",
      "name": "string", 
      "subtitle": "string",
      "price": "US$25",
      "originalPrice": "US$35",
      "discount": "29%",
      "brand": "string",
      "category": "string", 
      "image": "https://...",
      "images": ["https://..."],
      "inStock": true,
      "rating": 4.5,
      "reviewCount": 120
    }
  ]
}
```

### Error Response
```json
{
  "data": [],
  "message": "Search query is required",
  "success": false,
  "statusCode": 400
}
```

## JavaScript Testing Example

```javascript
// Test function for frontend integration
async function testSearchAPI() {
  const baseURL = 'http://localhost:8080/api';
  
  try {
    // Test 1: Basic search
    console.log('Testing basic search...');
    const response1 = await fetch(`${baseURL}/items/search?query=shirt`);
    const data1 = await response1.json();
    console.log('Basic search result:', data1);
    
    // Test 2: Empty results
    console.log('Testing empty query...');
    const response2 = await fetch(`${baseURL}/items/search?query=`);
    const data2 = await response2.json();
    console.log('Empty query result:', data2);
    
    // Test 3: Verify data structure
    if (data1.data && data1.data.length > 0) {
      const product = data1.data[0];
      console.log('Product structure check:');
      console.log('- Has id:', !!product.id);
      console.log('- Has name:', !!product.name);
      console.log('- Has price:', !!product.price);
      console.log('- Has image:', !!product.image);
      console.log('- Image is string:', typeof product.image === 'string');
    }
    
  } catch (error) {
    console.error('API Test Error:', error);
  }
}

// Run the test
testSearchAPI();
```

## Verification Checklist

- [ ] Endpoint responds (not 404)
- [ ] Returns JSON format
- [ ] Success response has `data` array
- [ ] Error response has proper error format
- [ ] Products have required fields (id, name, price)
- [ ] Images are string URLs (not objects)
- [ ] Prices are formatted with currency
- [ ] Empty search returns 400 error
