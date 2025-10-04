# 🎤 Voice Search (Microphone) Integration Guide for Frontend Team

## Overview
This document provides comprehensive instructions for integrating the enhanced voice search functionality with the backend API. The voice search system supports natural language queries and provides intelligent search results with enhanced relevance scoring.

## 🚀 API Endpoint

**POST** `/api/items/voice-search`

**Base URL:** `http://your-backend-domain/api/items/voice-search`

---

## 📱 Frontend Integration Steps

### Step 1: Install Required Dependencies

```bash
npm install @react-native-voice/voice
```

For iOS, also add permissions in `ios/YourApp/Info.plist`:
```xml
<key>NSMicrophoneUsageDescription</key>
<string>This app uses the microphone for voice search to help you find products quickly</string>
<key>NSSpeechRecognitionUsageDescription</key>
<string>This app uses speech recognition for voice search functionality</string>
```

For Android, add permissions in `android/app/src/main/AndroidManifest.xml`:
```xml
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.INTERNET" />
```

### Step 2: Update API Service (`src/services/yoraaBackendAPI.js`)

Add or update the voice search method:

```javascript
// Voice Search API Method
voiceSearchProducts: async (voiceText) => {
  try {
    console.log('🎤 Voice Search API called with:', voiceText);
    
    const response = await axios.post(
      `${API_URL}/api/items/voice-search`,
      { 
        query: voiceText,
        timestamp: new Date().toISOString()
      },
      {
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000 // 15 second timeout for voice search
      }
    );
    
    console.log('🎤 Voice Search Response:', {
      success: response.data.success,
      resultsCount: response.data.resultsCount,
      query: response.data.query
    });
    
    return response.data;
    
  } catch (error) {
    console.error('🎤 Voice search error:', error);
    throw error;
  }
}
```

### Step 3: Implement Voice Search in Your Search Screen

```javascript
import React, { useState, useEffect } from 'react';
import { Alert, Vibration } from 'react-native';
import Voice from '@react-native-voice/voice';
import yoraaAPI from '../services/yoraaBackendAPI';

const SearchScreen = () => {
  // Voice search states
  const [isVoiceSearching, setIsVoiceSearching] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceSearchResults, setVoiceSearchResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [resultsCount, setResultsCount] = useState(0);

  // Initialize voice recognition
  useEffect(() => {
    // Set up voice event handlers
    Voice.onSpeechStart = onSpeechStart;
    Voice.onSpeechRecognized = onSpeechRecognized;
    Voice.onSpeechEnd = onSpeechEnd;
    Voice.onSpeechError = onSpeechError;
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechPartialResults = onSpeechPartialResults;

    return () => {
      // Cleanup voice listeners
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  // Voice recognition event handlers
  const onSpeechStart = (event) => {
    console.log('🎤 Voice recognition started');
    setIsVoiceSearching(true);
    setIsRecording(true);
    
    // Optional: Provide haptic feedback
    Vibration.vibrate(50);
  };

  const onSpeechRecognized = (event) => {
    console.log('🎤 Voice recognized:', event);
  };

  const onSpeechEnd = (event) => {
    console.log('🎤 Voice recognition ended');
    setIsRecording(false);
  };

  const onSpeechError = (event) => {
    console.error('🎤 Voice recognition error:', event);
    setIsVoiceSearching(false);
    setIsRecording(false);
    
    Alert.alert(
      'Voice Search Error',
      'Could not recognize speech. Please try again or check microphone permissions.',
      [{ text: 'OK', style: 'cancel' }]
    );
  };

  const onSpeechResults = async (event) => {
    const spokenText = event.value[0];
    console.log('🎤 Voice input received:', spokenText);
    
    try {
      setIsVoiceSearching(true);
      
      // Update search input with recognized text
      setSearchQuery(spokenText);
      
      // Call the enhanced voice search API
      const response = await yoraaAPI.voiceSearchProducts(spokenText);
      
      if (response.success && response.data) {
        // Handle successful voice search
        handleVoiceSearchSuccess(response, spokenText);
      } else {
        // Handle API error response
        handleVoiceSearchError(new Error(response.message || 'Voice search failed'));
      }
      
    } catch (error) {
      console.error('🎤 Voice search processing error:', error);
      handleVoiceSearchError(error);
    } finally {
      setIsVoiceSearching(false);
      setIsRecording(false);
    }
  };

  const onSpeechPartialResults = (event) => {
    console.log('🎤 Partial results:', event.value);
    // Optional: Show partial results as user speaks
    if (event.value && event.value.length > 0) {
      setSearchQuery(event.value[0]);
    }
  };

  // Handle successful voice search
  const handleVoiceSearchSuccess = (response, originalQuery) => {
    setSearchResults(response.data);
    setResultsCount(response.resultsCount);
    setVoiceSearchResults(response.data);
    
    // Show success message
    if (response.resultsCount > 0) {
      Alert.alert(
        'Voice Search Results', 
        `Found ${response.resultsCount} products for "${response.query}"`
      );
    } else if (response.suggestions && response.suggestions.length > 0) {
      // Show suggestions when no results found
      Alert.alert(
        'No Results Found', 
        response.message + '\\n\\nSuggestions:\\n' + response.suggestions.join('\\n'),
        [
          { text: 'Try Again', onPress: startVoiceSearch },
          { text: 'Regular Search', onPress: () => {/* Focus on search input */} },
          { text: 'OK', style: 'cancel' }
        ]
      );
    }
  };

  // Handle voice search errors
  const handleVoiceSearchError = (error) => {
    console.error('🎤 Voice search error:', error);
    
    let errorMessage = 'Voice search failed. Please try again.';
    
    if (error.response?.status === 400) {
      errorMessage = 'Please speak clearly and try again.';
    } else if (error.code === 'NETWORK_ERROR') {
      errorMessage = 'Please check your internet connection and try again.';
    }
    
    Alert.alert('Voice Search Failed', errorMessage);
  };

  // Start voice search
  const startVoiceSearch = async () => {
    try {
      // Check if voice search is already in progress
      if (isVoiceSearching || isRecording) {
        console.log('🎤 Voice search already in progress');
        return;
      }
      
      console.log('🎤 Starting voice search...');
      
      // Clear previous results
      setVoiceSearchResults([]);
      
      // Start voice recognition
      await Voice.start('en-US'); // Change locale as needed
      
      console.log('🎤 Voice search started successfully');
      
    } catch (error) {
      console.error('🎤 Failed to start voice search:', error);
      
      Alert.alert(
        'Voice Search Unavailable',
        'Could not start voice recognition. Please check microphone permissions.',
        [
          { text: 'Settings', onPress: () => {/* Open app settings */} },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    }
  };

  // Stop voice search
  const stopVoiceSearch = async () => {
    try {
      console.log('🎤 Stopping voice search...');
      await Voice.stop();
      setIsRecording(false);
      setIsVoiceSearching(false);
    } catch (error) {
      console.error('🎤 Error stopping voice search:', error);
    }
  };

  // Voice search button component
  const renderVoiceSearchButton = () => (
    <TouchableOpacity
      onPress={isRecording ? stopVoiceSearch : startVoiceSearch}
      disabled={isVoiceSearching && !isRecording}
      style={[
        styles.voiceButton,
        isRecording && styles.voiceButtonActive,
        (isVoiceSearching && !isRecording) && styles.voiceButtonDisabled
      ]}
    >
      <Icon 
        name={isRecording ? "mic" : "mic-none"} 
        size={24} 
        color={isRecording ? "#FF0000" : "#666"} 
      />
      {isVoiceSearching && !isRecording && <ActivityIndicator size="small" />}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Search input with voice button */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search products or use voice search..."
          onSubmitEditing={() => {/* Handle text search */}}
        />
        {renderVoiceSearchButton()}
      </View>

      {/* Search results */}
      <FlatList
        data={searchResults}
        keyExtractor={(item) => item.id}
        renderItem={renderSearchResult}
        ListEmptyComponent={() => (
          <Text style={styles.emptyText}>
            {isVoiceSearching ? 'Processing voice search...' : 'No products found'}
          </Text>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 16,
    marginRight: 8,
  },
  voiceButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
  },
  voiceButtonActive: {
    backgroundColor: '#ffebee',
    borderColor: '#f44336',
  },
  voiceButtonDisabled: {
    opacity: 0.5,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#666',
  },
});

export default SearchScreen;
```

---

## 📋 API Response Format

### Successful Response (200)
```json
{
  "success": true,
  "searchType": "voice",
  "query": "red dress",
  "resultsCount": 15,
  "data": [
    {
      "id": "product_id",
      "name": "Red Summer Dress",
      "subtitle": "Elegant red dress perfect for summer occasions",
      "price": "US$49.99",
      "originalPrice": "US$69.99",
      "discount": "29%",
      "brand": "Fashion Brand",
      "category": "Women's Clothing",
      "image": "https://example.com/image.jpg",
      "images": ["https://example.com/image1.jpg", "https://example.com/image2.jpg"],
      "inStock": true,
      "rating": 4.5,
      "reviewCount": 128,
      "searchRelevance": "voice-optimized"
    }
  ],
  "suggestions": [],
  "message": "Found 15 products matching \\"red dress\\""
}
```

### No Results Response (200)
```json
{
  "success": true,
  "searchType": "voice",
  "query": "purple unicorn shirt",
  "resultsCount": 0,
  "data": [],
  "suggestions": [
    "Try searching for \\"purple\\" or similar items",
    "Check spelling or try broader terms",
    "Browse our categories for similar products"
  ],
  "message": "No products found for \\"purple unicorn shirt\\". Try different keywords."
}
```

### Error Response (400)
```json
{
  "success": false,
  "message": "Search query is required for voice search. Provide 'query' or 'text' field.",
  "data": [],
  "examples": [
    { "query": "red dress" },
    { "text": "show me blue jeans" }
  ]
}
```

---

## 🔍 Voice Search Features

### Natural Language Support
- ✅ Handles conversational queries: "show me red dresses", "I want blue jeans"
- ✅ Processes filler words: "find me", "show me", "I need"
- ✅ Supports descriptive queries: "casual wear for men"

### Smart Matching
- ✅ Product name and description matching
- ✅ Brand name recognition
- ✅ Category and subcategory detection
- ✅ Color, size, and material recognition
- ✅ Fuzzy matching for similar terms

### Enhanced Results
- ✅ Relevance-based scoring and ranking
- ✅ Stock availability filtering
- ✅ Category-based organization
- ✅ Helpful suggestions when no results found

---

## 🧪 Testing Your Implementation

### Test Queries
```javascript
const testQueries = [
  "shirt",                        // Single word
  "red dress",                   // Color + item
  "show me cotton t-shirts",     // Conversational
  "I want blue jeans",           // Natural language
  "find nike shoes",             // Brand search
  "men's clothing",              // Category search
  "casual wear for women",       // Descriptive
  "black leather jacket",        // Material + color
];
```

### Test Each Query
```javascript
testQueries.forEach(async (query) => {
  try {
    const response = await yoraaAPI.voiceSearchProducts(query);
    console.log(`Query: "${query}" -> ${response.resultsCount} results`);
  } catch (error) {
    console.error(`Query: "${query}" -> Error:`, error.message);
  }
});
```

---

## 🔧 Debugging & Troubleshooting

### Common Issues

**1. "Voice search endpoint not found"**
- ✅ Verify API endpoint: `POST /api/items/voice-search`
- ✅ Check API base URL configuration
- ✅ Ensure backend server is running

**2. "Microphone permission denied"**
- ✅ Check iOS Info.plist has microphone usage description
- ✅ Check Android manifest has RECORD_AUDIO permission
- ✅ Test permission request flow

**3. "Voice recognition not working"**
- ✅ Test on physical device (not simulator)
- ✅ Check internet connection
- ✅ Verify device microphone access

**4. "No voice search results"**
- ✅ Test API directly with curl/Postman
- ✅ Check if products exist in database
- ✅ Verify search query format

### Debug Commands

```bash
# Test API directly
curl -X POST http://localhost:8001/api/items/voice-search \\
  -H "Content-Type: application/json" \\
  -d '{"query": "test search"}'

# Check API response format
curl -X POST http://localhost:8001/api/items/voice-search \\
  -H "Content-Type: application/json" \\
  -d '{"query": "shirt"}' | jq .

# Test with various queries
curl -X POST http://localhost:8001/api/items/voice-search \\
  -H "Content-Type: application/json" \\
  -d '{"query": "show me red dresses"}' | jq '.resultsCount'
```

### Network Debugging
```javascript
// Monitor API calls
const response = await yoraaAPI.voiceSearchProducts("shirt");
console.log('Voice Search Response:', {
  success: response.success,
  resultsCount: response.resultsCount,
  query: response.query,
  hasData: response.data?.length > 0,
  message: response.message
});
```

---

## 📊 Analytics (Optional)

Track voice search usage for insights:

```javascript
const trackVoiceSearch = (query, resultsCount) => {
  // Track voice search events
  analytics().logEvent('voice_search', {
    query: query,
    results_count: resultsCount,
    search_type: 'voice',
    timestamp: new Date().toISOString()
  });
};

// Use in voice search handler
Voice.onSpeechResults = async (event) => {
  const spokenText = event.value[0];
  
  try {
    const response = await yoraaAPI.voiceSearchProducts(spokenText);
    
    if (response.success) {
      // Track the voice search
      trackVoiceSearch(response.query, response.resultsCount);
      
      // Handle results...
    }
  } catch (error) {
    // Handle errors...
  }
};
```

---

## 🚀 Production Checklist

Before deploying voice search to production:

- [ ] Test microphone permissions on both iOS and Android
- [ ] Test voice recognition on physical devices
- [ ] Verify API endpoint is accessible from production app
- [ ] Test network error handling
- [ ] Test with various accents and speech patterns
- [ ] Verify search results are relevant and properly formatted
- [ ] Test voice search timeout handling
- [ ] Implement analytics tracking (optional)
- [ ] Add accessibility support for voice search button
- [ ] Test voice search in different network conditions

---

## 🎉 Ready for Production!

The voice search API is:
- ✅ **Fully tested** with comprehensive test suite
- ✅ **Production ready** with proper error handling  
- ✅ **Backward compatible** with existing search UI
- ✅ **Performance optimized** with smart result ranking
- ✅ **Future ready** for audio file processing

Your voice search implementation will provide users with a natural, conversational way to find products using their voice! 🎤✨

---

## 📞 Support

If you encounter any issues:

1. **Check the logs**: Voice search operations are logged with 🎤 emoji
2. **Test API directly**: Use curl commands above to verify backend
3. **Check network**: Ensure API endpoint is accessible
4. **Verify payload**: Make sure you're sending `{ "query": "search term" }`

The voice search API is designed to be a drop-in enhancement that works seamlessly with your existing search implementation! 🚀
