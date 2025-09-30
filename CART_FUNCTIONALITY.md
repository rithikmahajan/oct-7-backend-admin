# Cart Functionality - Backend Documentation

## Overview

The cart functionality in the Yoraa e-commerce backend is a comprehensive system that manages user shopping carts with support for multiple product variants, inventory management, and user authentication. The system is built using Node.js, Express.js, and MongoDB with Mongoose ODM.

## Architecture Components

### 1. **Cart Model** (`src/models/Cart.js`)

The Cart model represents individual items in a user's shopping cart with the following schema:

```javascript
{
  user: ObjectId,        // Reference to User model (required)
  item: ObjectId,        // Reference to Item model (required)
  size: String,          // Product size (required)
  sku: String,           // Stock Keeping Unit (required)
  quantity: Number       // Item quantity (default: 1, min: 1)
}
```

#### Key Features:
- **User Association**: Each cart item is linked to a specific user
- **Product Variants**: Supports different sizes and SKUs for the same product
- **Quantity Management**: Tracks quantity with minimum validation
- **Timestamps**: Automatic `createdAt` and `updatedAt` fields
- **Pre-save Validation**: Validates SKU and size against the associated Item

### 2. **Cart Controller** (`src/controllers/cartController/CartController.js`)

The controller handles all cart-related business logic with the following operations:

#### **Add Item to Cart** (`create`)
- **Endpoint**: `POST /api/cart/`
- **Authentication**: Required (JWT token)
- **Request Body**:
  ```json
  {
    "itemId": "product_object_id",
    "size": "M",
    "sku": "optional_sku",
    "quantity": 2
  }
  ```

**Process Flow**:
1. Validates item existence in database
2. Performs flexible size/SKU validation:
   - If SKU provided: validates both size and SKU
   - If no SKU: finds by size and uses corresponding SKU
   - Fallback mechanisms for partial matches
3. Checks stock availability against requested quantity
4. Updates existing cart item quantity OR creates new cart item
5. Returns success/error response with detailed information

**Stock Validation**:
```javascript
const availableStock = sizeVariant.stock || sizeVariant.quantity || 0;
if (availableStock < quantity) {
  // Return insufficient stock error with details
}
```

#### **Get User Cart** (`getByUserId`)
- **Endpoint**: `GET /api/cart/user`
- **Authentication**: Required
- **Response**: Array of cart items with populated item details

#### **Update Cart Item** (`updateById`)
- **Endpoint**: `PATCH /api/cart/:id`
- **Authentication**: Required
- **Updatable Fields**: `quantity`, `size`, `sku`
- **Features**: Partial updates supported

#### **Delete Cart Item** (`deleteById`)
- **Endpoint**: `DELETE /api/cart/:id`
- **Authentication**: Required
- **Action**: Removes specific cart item by ID

#### **Clear Entire Cart** (`deleteByUserId`)
- **Endpoint**: `DELETE /api/cart/user/delete`
- **Authentication**: Required
- **Action**: Removes all cart items for the authenticated user

#### **Delete by Item ID** (`deleteByItemId`)
- **Endpoint**: `DELETE /api/cart/item/:itemId`
- **Authentication**: Required
- **Action**: Removes specific product from cart regardless of variants

### 3. **Cart Routes** (`src/routes/CartRoutes.js`)

All cart endpoints are protected by JWT authentication middleware:

```javascript
const { verifyToken } = require("../middleware/VerifyToken");

cartRoutes
  .post("/", verifyToken, cartController.create)
  .get("/user", verifyToken, cartController.getByUserId)
  .patch("/:id", verifyToken, cartController.updateById)
  .delete("/:id", verifyToken, cartController.deleteById)
  .delete("/user/delete", verifyToken, cartController.deleteByUserId)
  .delete("/item/:itemId", verifyToken, cartController.deleteByItemId)
```

## Data Flow

### Adding Item to Cart

```mermaid
graph TD
    A[Client Request] --> B[JWT Verification]
    B --> C[Extract User ID]
    C --> D[Validate Item Exists]
    D --> E[Flexible Size/SKU Validation]
    E --> F[Check Stock Availability]
    F --> G{Item Already in Cart?}
    G -->|Yes| H[Update Quantity]
    G -->|No| I[Create New Cart Item]
    H --> J[Save to Database]
    I --> J
    J --> K[Return Response]
```

### Retrieving Cart Items

```mermaid
graph TD
    A[Client Request] --> B[JWT Verification]
    B --> C[Extract User ID]
    C --> D[Query Cart Items]
    D --> E[Populate Item Details]
    E --> F[Return Cart Data]
```

## Key Features

### 1. **Flexible SKU Management**
The system supports multiple validation strategies:
- **Primary**: Validate both size and SKU
- **Fallback 1**: Find by SKU only, ignore size mismatch
- **Fallback 2**: Find by size only, use corresponding SKU
- **Auto-correction**: Updates SKU if found by size-only match

### 2. **Inventory Integration**
- Real-time stock checking against `Item.sizes` array
- Supports both `stock` and `quantity` fields for backward compatibility
- Prevents overselling with detailed error messages

### 3. **User Isolation**
- All cart operations are user-specific
- JWT-based authentication ensures data privacy
- User ID automatically extracted from token

### 4. **Error Handling**
Comprehensive error handling with specific error types:
- **Validation Errors**: Invalid size/SKU combinations
- **Stock Errors**: Insufficient inventory
- **Authentication Errors**: Invalid/expired tokens
- **Database Errors**: Connection and query issues

### 5. **Performance Optimizations**
- Efficient database queries with proper indexing
- Population of related data in single queries
- Minimal data transfer with selective field returns

## Security Considerations

### Authentication
- All endpoints require valid JWT tokens
- Token verification middleware extracts user information
- Automatic token expiration handling

### Data Validation
- Pre-save hooks validate SKU/size combinations
- Input sanitization and type checking
- Minimum quantity validation (prevents zero/negative quantities)

### Error Information
- Detailed error responses for debugging
- No sensitive information exposure
- Proper HTTP status codes

## Integration Points

### With Item Management
- Real-time inventory checking
- Product variant validation
- Size and SKU relationship management

### With User Authentication
- JWT token integration
- User-specific cart isolation
- Session management

### With Order Processing
- Cart data can be converted to orders
- Inventory deduction after successful orders
- Cart clearing after purchase

## API Response Format

All cart operations use the standardized `ApiResponse` utility:

```javascript
{
  "data": {...},           // Response data or null
  "message": "string",     // Success/error message
  "success": boolean,      // Operation status
  "status": number,        // HTTP status code
  "error": "string"        // Error details (if any)
}
```

## Database Relationships

```mermaid
erDiagram
    User ||--o{ Cart : owns
    Item ||--o{ Cart : contains
    Cart {
        ObjectId user
        ObjectId item
        String size
        String sku
        Number quantity
        Date createdAt
        Date updatedAt
    }
    User {
        ObjectId _id
        String email
        String name
    }
    Item {
        ObjectId _id
        String name
        Array sizes
    }
```

## Usage Examples

### Adding Item to Cart
```bash
POST /api/cart/
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "itemId": "60d5ecb74f8a2c001f5e4e8a",
  "size": "L",
  "sku": "TSH-L-001",
  "quantity": 2
}
```

### Getting User Cart
```bash
GET /api/cart/user
Authorization: Bearer <jwt_token>
```

### Updating Cart Item
```bash
PATCH /api/cart/60d5ecb74f8a2c001f5e4e8b
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "quantity": 3
}
```

### Clearing Cart
```bash
DELETE /api/cart/user/delete
Authorization: Bearer <jwt_token>
```

## Error Scenarios

### Common Error Responses

1. **Item Not Found**
   ```json
   {
     "data": null,
     "message": "Item not found",
     "success": false,
     "status": 404
   }
   ```

2. **Invalid Size/SKU**
   ```json
   {
     "data": {
       "availableSizes": [...],
       "requestedSize": "XL",
       "requestedSku": "invalid-sku"
     },
     "message": "Invalid size or SKU",
     "success": false,
     "status": 400
   }
   ```

3. **Insufficient Stock**
   ```json
   {
     "data": {
       "availableStock": 1,
       "requestedQuantity": 5,
       "size": "M",
       "sku": "TSH-M-001"
     },
     "message": "Insufficient stock. Only 1 items available",
     "success": false,
     "status": 400
   }
   ```

## Best Practices

### For Frontend Integration
1. Always handle authentication errors and redirect to login
2. Implement optimistic UI updates with rollback on failure
3. Show loading states during cart operations
4. Display detailed error messages from API responses
5. Regularly sync cart state with backend

### For Backend Maintenance
1. Monitor cart abandonment rates
2. Implement cart cleanup for expired items
3. Regular inventory synchronization
4. Log cart operations for analytics
5. Implement rate limiting for cart operations

## Future Enhancements

### Potential Improvements
1. **Cart Persistence**: Save cart items for guest users
2. **Cart Sharing**: Allow users to share cart links
3. **Bulk Operations**: Add/remove multiple items at once
4. **Cart Analytics**: Track user behavior and conversion rates
5. **Real-time Updates**: WebSocket integration for live cart updates
6. **Cart Recommendations**: Suggest related items based on cart contents

This documentation provides a comprehensive overview of the cart functionality implementation in the Yoraa e-commerce backend system.
