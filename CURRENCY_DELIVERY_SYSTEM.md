# Location-Based Currency Conversion & Delivery System

This system implements location-based currency conversion (INR for India, USD for international users) and delivery options (free delivery for India, international delivery for others) for an e-commerce platform.

## 🌍 Features

- **Automatic Location Detection**: Detects user location from address, request headers, or manual selection
- **Currency Conversion**: Shows prices in INR (₹) for Indian users and USD ($) for international users
- **Delivery Options**: Free delivery options for India, international shipping for other countries
- **Real-time Updates**: Automatic price conversion based on current exchange rates
- **Frontend Components**: Ready-to-use React components for enhanced UI
- **Middleware Integration**: Automatic price conversion at the API level

## 📁 File Structure

### Backend Files
```
src/
├── utils/
│   ├── currencyUtils.js          # Currency conversion utilities
│   └── deliveryUtils.js          # Delivery options logic
├── middleware/
│   └── locationPricingMiddleware.js  # Location detection & pricing middleware
└── controllers/
    └── paymentController/
        └── OrderController.js     # Enhanced with currency & delivery features
```

### Frontend Files
```
final/src/
├── utils/
│   └── currencyUtils.js          # Frontend currency utilities
├── components/
│   ├── LocationCurrencySelector.jsx    # Location selection modal
│   ├── DeliveryOptionsSelector.jsx     # Delivery options component
│   ├── EnhancedCart.jsx               # Enhanced shopping cart
│   └── ProductsGrid.jsx               # Products display with currency
└── api/
    └── endpoints.js               # Updated API endpoints
```

## 🚀 Installation & Setup

### 1. Backend Setup

All backend files are already created and routes are configured with middleware. The system is ready to use.

### 2. Frontend Dependencies

Add required dependencies to your React project:

```bash
cd final
npm install lucide-react
```

### 3. Environment Variables

Add to your `.env` file:

```env
# Currency conversion API (optional - system has fallback rates)
EXCHANGE_RATE_API_KEY=your_api_key_here

# Default currency settings
DEFAULT_CURRENCY=INR
FALLBACK_EXCHANGE_RATE=83
```

## 🔧 Usage

### Backend Usage

The middleware is already applied to relevant routes:
- Item routes (`NewItemRoutes.js`)
- Cart routes (`CartRoutes.js`)
- Order routes (`OrderRoutes.js`)

#### Manual Currency Conversion

```javascript
const { convertPrice, getCurrencyByCountry } = require('./src/utils/currencyUtils');

// Convert price based on country
const convertedPrice = await convertPrice(100, 'US');
console.log(convertedPrice); // { price: 1.20, currency: 'USD', exchangeRate: 83 }

// Get currency for country
const currency = getCurrencyByCountry('IN');
console.log(currency); // 'INR'
```

#### Delivery Options

```javascript
const { getDeliveryOptionsByCountry } = require('./src/utils/deliveryUtils');

// Get delivery options for a country
const options = await getDeliveryOptionsByCountry('US');
console.log(options);
// [
//   { id: 'international_standard', name: 'International Standard', cost: 25, days: '7-14' },
//   { id: 'international_express', name: 'International Express', cost: 50, days: '3-7' }
// ]
```

### Frontend Usage

#### 1. LocationCurrencySelector Component

```jsx
import LocationCurrencySelector from './components/LocationCurrencySelector';

function App() {
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [userLocation, setUserLocation] = useState(null);

  return (
    <div>
      <button onClick={() => setShowLocationModal(true)}>
        Change Location
      </button>
      
      <LocationCurrencySelector
        showModal={showLocationModal}
        onClose={() => setShowLocationModal(false)}
        onLocationChange={setUserLocation}
        currentLocation={userLocation}
      />
    </div>
  );
}
```

#### 2. Enhanced Cart Component

```jsx
import EnhancedCart from './components/EnhancedCart';

function CartPage() {
  return (
    <div>
      <h1>Your Cart</h1>
      <EnhancedCart />
    </div>
  );
}
```

#### 3. Products Grid with Currency

```jsx
import ProductsGrid from './components/ProductsGrid';

function ProductsPage() {
  const [products, setProducts] = useState([]);

  const handleAddToCart = (product) => {
    // Add to cart logic
    console.log('Added to cart:', product);
  };

  const handleToggleWishlist = (product) => {
    // Wishlist logic
    console.log('Toggled wishlist:', product);
  };

  return (
    <ProductsGrid
      products={products}
      onAddToCart={handleAddToCart}
      onToggleWishlist={handleToggleWishlist}
    />
  );
}
```

#### 4. Utility Functions

```javascript
import { getUserLocation, formatPrice, convertPricesForDisplay } from './utils/currencyUtils';

// Get user's current location
const location = await getUserLocation();
console.log(location); // { country: 'US', currency: 'USD', isIndia: false }

// Format price with currency
const formatted = formatPrice(100, 'USD');
console.log(formatted); // '$100.00'

// Convert multiple products for display
const convertedProducts = await convertPricesForDisplay(products, 'US');
```

## 🎨 Customization

### Currency Support

To add support for more currencies, update the `getCurrencyByCountry` function:

```javascript
// In src/utils/currencyUtils.js
const getCurrencyByCountry = (countryCode) => {
  const currencyMap = {
    'IN': 'INR',
    'US': 'USD',
    'GB': 'GBP',    // Add more currencies
    'CA': 'CAD',
    'AU': 'AUD',
    // ... add more as needed
  };
  
  return currencyMap[countryCode] || 'USD';
};
```

### Delivery Options

Customize delivery options in `src/utils/deliveryUtils.js`:

```javascript
const getDeliveryOptionsByCountry = async (countryCode) => {
  if (countryCode === 'IN') {
    return [
      { id: 'free_standard', name: 'Free Standard Delivery', cost: 0, days: '3-5' },
      { id: 'express', name: 'Express Delivery', cost: 50, days: '1-2' },
      // Add more Indian delivery options
    ];
  }
  
  // International options
  return [
    { id: 'international_standard', name: 'International Standard', cost: 25, days: '7-14' },
    // Add more international options
  ];
};
```

### Styling

All components use Tailwind CSS classes. Customize by modifying the className props:

```jsx
// Example: Custom button styling
<button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
  Add to Cart
</button>
```

## 📱 API Endpoints

### New Endpoints Added

```javascript
// Get delivery options based on location
GET /api/orders/delivery-options
Headers: { Authorization: "Bearer <token>" }

// Convert prices for display
POST /api/orders/convert-prices
Body: {
  items: [...],
  country: "US"
}
```

### Existing Endpoints Enhanced

All product and cart endpoints now automatically apply currency conversion based on user location detected from:
1. User's saved address
2. Request headers (`x-user-country`)
3. Default to India (INR)

## 🧪 Testing

### Test Currency Conversion

```javascript
// Test with different countries
const testCountries = ['IN', 'US', 'GB', 'CA'];

for (const country of testCountries) {
  const result = await convertPrice(1000, country);
  console.log(`${country}: ${result.currency} ${result.price}`);
}
```

### Test Delivery Options

```javascript
// Test delivery options for different locations
const indiaOptions = await getDeliveryOptionsByCountry('IN');
const usOptions = await getDeliveryOptionsByCountry('US');

console.log('India options:', indiaOptions);
console.log('US options:', usOptions);
```

## 🚨 Important Notes

1. **Exchange Rate Updates**: The system uses fallback rates. For production, integrate with a real currency API.

2. **Location Detection**: Location is detected in this order:
   - User's address from database
   - `x-user-country` header
   - Default to India

3. **Price Storage**: Original prices are always stored in INR in the database. Conversion happens at display time.

4. **Middleware Application**: The middleware is automatically applied to:
   - All item GET routes
   - Cart GET routes  
   - Order GET routes

5. **Frontend State**: Location preference is saved to localStorage and persists across sessions.

## 🔄 Integration Steps

1. **Backend**: Already integrated - middleware is applied to routes
2. **Frontend**: Import and use the provided components
3. **State Management**: Components work with existing Redux store
4. **API Calls**: Use the updated endpoints.js file
5. **Testing**: Test with different location headers

## 📞 Support

For issues or questions:
1. Check console logs for currency conversion errors
2. Verify middleware is properly applied to routes
3. Ensure frontend components are imported correctly
4. Test API endpoints with different country headers

## 🎯 Future Enhancements

- Real-time exchange rate updates
- More currency support (EUR, GBP, etc.)
- Advanced shipping calculations
- Location-based tax calculations
- Multi-language support based on location

---

**Status**: ✅ Complete and Ready for Integration

The system is fully implemented with backend utilities, middleware, controllers, and frontend components. All files are created and routes are configured.
