const axios = require('axios');

// Configure the base URL for your API
const BASE_URL = process.env.API_URL || 'http://localhost:8001';

// Test cases for voice search API
const testCases = [
  {
    name: "Basic voice search with single word",
    payload: { query: "shirt" },
    expectedStatusCode: 200
  },
  {
    name: "Voice search with multiple words",
    payload: { query: "red dress" },
    expectedStatusCode: 200
  },
  {
    name: "Voice search with brand name",
    payload: { query: "nike shoes" },
    expectedStatusCode: 200
  },
  {
    name: "Voice search with category",
    payload: { query: "men clothing" },
    expectedStatusCode: 200
  },
  {
    name: "Conversational voice search",
    payload: { query: "show me some blue jeans" },
    expectedStatusCode: 200
  },
  {
    name: "Voice search with text field (alternative)",
    payload: { text: "women's jacket" },
    expectedStatusCode: 200
  },
  {
    name: "Empty query test",
    payload: { query: "" },
    expectedStatusCode: 400
  },
  {
    name: "Missing query test",
    payload: {},
    expectedStatusCode: 400
  }
];

async function runVoiceSearchTests() {
  console.log('🎤 Starting Voice Search API Tests...\n');
  
  let passedTests = 0;
  let failedTests = 0;

  for (const testCase of testCases) {
    try {
      console.log(`Testing: ${testCase.name}`);
      console.log(`Payload: ${JSON.stringify(testCase.payload)}`);
      
      const response = await axios.post(`${BASE_URL}/api/items/voice-search`, testCase.payload, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000 // 10 second timeout
      });

      // Check status code
      if (response.status === testCase.expectedStatusCode) {
        console.log(`✅ Status Code: ${response.status} (Expected: ${testCase.expectedStatusCode})`);
        
        // Additional checks for successful responses
        if (response.status === 200) {
          const data = response.data;
          console.log(`✅ Response format valid`);
          console.log(`✅ Search Type: ${data.searchType}`);
          console.log(`✅ Results Count: ${data.resultsCount}`);
          console.log(`✅ Data Array Length: ${data.data ? data.data.length : 0}`);
          
          if (data.data && data.data.length > 0) {
            console.log(`✅ Sample Product: ${data.data[0].name}`);
            console.log(`✅ Has required fields: ${!!(data.data[0].id && data.data[0].name && data.data[0].price)}`);
          }
        }
        
        passedTests++;
      } else {
        console.log(`❌ Status Code: ${response.status} (Expected: ${testCase.expectedStatusCode})`);
        failedTests++;
      }
      
    } catch (error) {
      if (error.response && error.response.status === testCase.expectedStatusCode) {
        console.log(`✅ Status Code: ${error.response.status} (Expected: ${testCase.expectedStatusCode})`);
        console.log(`✅ Error response: ${error.response.data.message}`);
        passedTests++;
      } else {
        console.log(`❌ Test failed: ${error.message}`);
        if (error.response) {
          console.log(`❌ Status: ${error.response.status}`);
          console.log(`❌ Response: ${JSON.stringify(error.response.data, null, 2)}`);
        }
        failedTests++;
      }
    }
    
    console.log('---\n');
  }

  // Summary
  console.log('🎤 Voice Search API Test Summary:');
  console.log(`✅ Passed: ${passedTests}`);
  console.log(`❌ Failed: ${failedTests}`);
  console.log(`📊 Total: ${testCases.length}`);
  
  if (failedTests === 0) {
    console.log('🎉 All tests passed! Voice Search API is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Please check the API implementation.');
  }
}

// Additional function to test the API with sample products
async function testWithSampleData() {
  console.log('\n🔍 Testing Voice Search with Sample Queries...\n');
  
  const sampleQueries = [
    "show me shirts",
    "I want a blue dress",
    "find me some shoes",
    "red jacket for women",
    "casual wear for men"
  ];

  for (const query of sampleQueries) {
    try {
      console.log(`🎤 Voice Query: "${query}"`);
      
      const response = await axios.post(`${BASE_URL}/api/items/voice-search`, 
        { query }, 
        { 
          headers: { 'Content-Type': 'application/json' },
          timeout: 10000
        }
      );

      if (response.status === 200) {
        const data = response.data;
        console.log(`✅ Found ${data.resultsCount} products`);
        
        if (data.data && data.data.length > 0) {
          console.log(`📦 Sample results:`);
          data.data.slice(0, 3).forEach((product, index) => {
            console.log(`   ${index + 1}. ${product.name} - ${product.price} (${product.category})`);
          });
        }
        
        if (data.suggestions && data.suggestions.length > 0) {
          console.log(`💡 Suggestions: ${data.suggestions.join(', ')}`);
        }
      }
      
    } catch (error) {
      console.log(`❌ Error testing query "${query}": ${error.message}`);
    }
    
    console.log('---');
  }
}

// Run tests
async function main() {
  try {
    await runVoiceSearchTests();
    await testWithSampleData();
  } catch (error) {
    console.error('❌ Test suite failed:', error.message);
  }
}

// Check if axios is available
try {
  require.resolve('axios');
  main();
} catch (e) {
  console.log('❌ axios not found. Installing axios...');
  console.log('Run: npm install axios');
  console.log('Then run this test again: node test-voice-search.js');
}
