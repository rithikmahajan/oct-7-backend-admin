// Delivery options configuration based on location
const DELIVERY_OPTIONS = {
  INDIA: {
    FREE_DELIVERY: {
      id: 'free_delivery_india',
      name: 'Free Delivery',
      description: 'Free delivery within India (5-7 business days)',
      cost: 0,
      currency: 'INR',
      estimatedDays: '5-7',
      countries: ['India', 'IN'],
      minOrderAmount: 500, // Free delivery above ₹500
      maxWeight: 5, // kg
      trackingAvailable: true
    },
    EXPRESS_DELIVERY: {
      id: 'express_delivery_india', 
      name: 'Express Delivery',
      description: 'Express delivery within India (1-2 business days)',
      cost: 150,
      currency: 'INR',
      estimatedDays: '1-2',
      countries: ['India', 'IN'],
      minOrderAmount: 0,
      maxWeight: 5, // kg
      trackingAvailable: true
    }
  },
  INTERNATIONAL: {
    INTERNATIONAL_STANDARD: {
      id: 'international_standard',
      name: 'International Delivery',
      description: 'Standard international delivery (7-14 business days)',
      cost: 25, // USD
      currency: 'USD',
      estimatedDays: '7-14',
      countries: ['*'], // All countries except India
      minOrderAmount: 0,
      maxWeight: 5, // kg
      trackingAvailable: true
    },
    INTERNATIONAL_EXPRESS: {
      id: 'international_express',
      name: 'International Express',
      description: 'Express international delivery (3-5 business days)',
      cost: 45, // USD
      currency: 'USD', 
      estimatedDays: '3-5',
      countries: ['*'], // All countries except India
      minOrderAmount: 0,
      maxWeight: 5, // kg
      trackingAvailable: true
    }
  }
};

// Function to determine if location is India
const isIndianLocation = (country) => {
  if (!country) return false;
  
  const normalizedCountry = country.toLowerCase().trim();
  return normalizedCountry.includes('india') || 
         normalizedCountry === 'in' || 
         normalizedCountry === 'ind';
};

// Get available delivery options based on user's country
const getDeliveryOptionsByCountry = (country, cartTotal = 0, cartWeight = 0) => {
  const isIndia = isIndianLocation(country);
  
  if (isIndia) {
    const options = Object.values(DELIVERY_OPTIONS.INDIA);
    
    return options.map(option => {
      // Check if free delivery applies
      if (option.id === 'free_delivery_india' && cartTotal >= option.minOrderAmount) {
        return {
          ...option,
          cost: 0,
          description: `${option.description} - Eligible for free delivery!`,
          isEligible: cartWeight <= option.maxWeight
        };
      }
      
      // Regular delivery options
      return {
        ...option,
        isEligible: cartWeight <= option.maxWeight,
        cost: cartTotal >= option.minOrderAmount && option.id === 'free_delivery_india' ? 0 : option.cost
      };
    }).filter(option => option.isEligible);
  } else {
    // International delivery options
    const options = Object.values(DELIVERY_OPTIONS.INTERNATIONAL);
    
    return options.map(option => ({
      ...option,
      isEligible: cartWeight <= option.maxWeight
    })).filter(option => option.isEligible);
  }
};

// Calculate shipping cost based on delivery option and location
const calculateShippingCost = (deliveryOptionId, country, cartTotal = 0, cartWeight = 0) => {
  const availableOptions = getDeliveryOptionsByCountry(country, cartTotal, cartWeight);
  const selectedOption = availableOptions.find(opt => opt.id === deliveryOptionId);
  
  if (!selectedOption) {
    throw new Error('Invalid delivery option selected');
  }
  
  // Apply free delivery logic for India
  if (selectedOption.id === 'free_delivery_india' && cartTotal >= selectedOption.minOrderAmount) {
    return {
      cost: 0,
      currency: selectedOption.currency,
      option: selectedOption,
      freeDeliveryApplied: true
    };
  }
  
  return {
    cost: selectedOption.cost,
    currency: selectedOption.currency,
    option: selectedOption,
    freeDeliveryApplied: false
  };
};

// Get default delivery option for a country
const getDefaultDeliveryOption = (country) => {
  const isIndia = isIndianLocation(country);
  
  if (isIndia) {
    return DELIVERY_OPTIONS.INDIA.FREE_DELIVERY;
  } else {
    return DELIVERY_OPTIONS.INTERNATIONAL.INTERNATIONAL_STANDARD;
  }
};

// Check if free delivery is available for the cart
const checkFreeDeliveryEligibility = (country, cartTotal = 0) => {
  const isIndia = isIndianLocation(country);
  
  if (isIndia) {
    const freeDeliveryOption = DELIVERY_OPTIONS.INDIA.FREE_DELIVERY;
    return {
      eligible: cartTotal >= freeDeliveryOption.minOrderAmount,
      minOrderAmount: freeDeliveryOption.minOrderAmount,
      amountNeeded: Math.max(0, freeDeliveryOption.minOrderAmount - cartTotal),
      currency: freeDeliveryOption.currency
    };
  }
  
  return {
    eligible: false,
    minOrderAmount: 0,
    amountNeeded: 0,
    currency: 'USD'
  };
};

// Convert shipping costs to user's currency
const convertShippingCosts = async (deliveryOptions, targetCurrency, exchangeRate = 1) => {
  if (!Array.isArray(deliveryOptions)) {
    return deliveryOptions;
  }
  
  return deliveryOptions.map(option => {
    // If option currency matches target currency, no conversion needed
    if (option.currency === targetCurrency) {
      return option;
    }
    
    // Convert cost based on currency
    let convertedCost = option.cost;
    
    if (option.currency === 'INR' && targetCurrency === 'USD') {
      convertedCost = Math.round((option.cost * exchangeRate) * 100) / 100;
    } else if (option.currency === 'USD' && targetCurrency === 'INR') {
      convertedCost = Math.round((option.cost / exchangeRate) * 100) / 100;
    }
    
    return {
      ...option,
      cost: convertedCost,
      currency: targetCurrency,
      originalCost: option.cost,
      originalCurrency: option.currency
    };
  });
};

// Get delivery tab options for UI
const getDeliveryTabs = (country) => {
  const isIndia = isIndianLocation(country);
  
  if (isIndia) {
    return [
      {
        id: 'free_delivery',
        name: 'Free Delivery',
        description: 'Free delivery within India',
        icon: '🚚',
        popular: true
      },
      {
        id: 'express_delivery', 
        name: 'Express Delivery',
        description: 'Faster delivery option',
        icon: '⚡',
        popular: false
      }
    ];
  } else {
    return [
      {
        id: 'international_delivery',
        name: 'International Delivery',
        description: 'Worldwide shipping available',
        icon: '🌍',
        popular: true
      }
    ];
  }
};

module.exports = {
  DELIVERY_OPTIONS,
  isIndianLocation,
  getDeliveryOptionsByCountry,
  calculateShippingCost,
  getDefaultDeliveryOption,
  checkFreeDeliveryEligibility,
  convertShippingCosts,
  getDeliveryTabs
};
