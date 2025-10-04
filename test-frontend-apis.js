#!/usr/bin/env node

/**
 * Frontend Filter API Test Script
 * Tests the newly implemented public filter endpoints
 */

const axios = require('axios');

// Configuration
const BASE_URL = process.env.API_BASE_URL || 'http://localhost:8001/api';
const TEST_TIMEOUT = 10000;

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(colors[color] + message + colors.reset);
}

async function testAPI(url, description, method = 'GET', data = null) {
  try {
    log(`\n🔍 Testing: ${description}`, 'blue');
    log(`   URL: ${method} ${url}`, 'blue');
    
    const config = {
      method,
      url,
      timeout: TEST_TIMEOUT,
      validateStatus: () => true // Don't throw on non-200 status
    };
    
    if (data) {
      config.data = data;
      log(`   Data: ${JSON.stringify(data)}`, 'blue');
    }
    
    const response = await axios(config);
    
    if (response.status >= 200 && response.status < 300) {
      log(`✅ SUCCESS [${response.status}] ${description}`, 'green');
      
      if (response.data) {
        if (response.data.success !== undefined) {
          log(`   Success: ${response.data.success}`, 'green');
        }
        if (response.data.data) {
          if (Array.isArray(response.data.data.filters)) {
            log(`   Filters Found: ${response.data.data.filters.length}`, 'green');
            response.data.data.filters.forEach(filter => {
              log(`     - ${filter.key}: ${filter.values?.length || 0} values`, 'green');
            });
          }
          if (response.data.data.priceSettings) {
            const { minPrice, maxPrice, currencySymbol } = response.data.data.priceSettings;
            log(`   Price Range: ${currencySymbol}${minPrice} - ${currencySymbol}${maxPrice}`, 'green');
          }
          if (response.data.data.items) {
            log(`   Items Found: ${response.data.data.items.length}`, 'green');
          }
        }
      }
      return { success: true, data: response.data };
    } else {
      log(`❌ FAILED [${response.status}] ${description}`, 'red');
      log(`   Error: ${response.data?.message || response.statusText}`, 'red');
      return { success: false, error: response.data };
    }
  } catch (error) {
    log(`❌ ERROR [${error.code}] ${description}`, 'red');
    if (error.code === 'ECONNREFUSED') {
      log(`   Server appears to be offline. Please start the server first.`, 'yellow');
    } else {
      log(`   Error: ${error.message}`, 'red');
    }
    return { success: false, error: error.message };
  }
}

async function main() {
  log('🚀 Frontend Filter API Test Suite', 'bold');
  log('=====================================', 'bold');
  log(`Base URL: ${BASE_URL}`, 'blue');
  
  const results = [];
  
  // Test 1: Public Active Filters
  const test1 = await testAPI(
    `${BASE_URL}/filters/public/active`,
    'Fetch Public Active Filters'
  );
  results.push({ name: 'Public Active Filters', ...test1 });
  
  // Test 2: Public Price Settings
  const test2 = await testAPI(
    `${BASE_URL}/filters/public/price-settings`,
    'Fetch Public Price Settings'
  );
  results.push({ name: 'Public Price Settings', ...test2 });
  
  // Test 3: Filtered Items (no filters)
  const test3 = await testAPI(
    `${BASE_URL}/items/filtered?page=1&limit=5`,
    'Fetch Items (No Filters)'
  );
  results.push({ name: 'Basic Item Filtering', ...test3 });
  
  // Test 4: Price Range Filter
  const test4 = await testAPI(
    `${BASE_URL}/items/filtered?priceMin=500&priceMax=5000&page=1&limit=5`,
    'Fetch Items (Price Filter)'
  );
  results.push({ name: 'Price Range Filtering', ...test4 });
  
  // Test 5: Complex Filter Example
  const complexFilters = JSON.stringify({
    color: [{ name: 'Black' }, { name: 'White' }],
    size: [{ name: 'M' }, { name: 'L' }]
  });
  const test5 = await testAPI(
    `${BASE_URL}/items/filtered?filters=${encodeURIComponent(complexFilters)}&sort=price_asc&page=1&limit=5`,
    'Fetch Items (Complex Filters + Sort)'
  );
  results.push({ name: 'Complex Filtering', ...test5 });
  
  // Summary
  log('\n📊 TEST SUMMARY', 'bold');
  log('===============', 'bold');
  
  const passed = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  
  results.forEach(result => {
    const status = result.success ? '✅' : '❌';
    const color = result.success ? 'green' : 'red';
    log(`${status} ${result.name}`, color);
  });
  
  log(`\nResults: ${passed} passed, ${failed} failed`, passed === results.length ? 'green' : 'yellow');
  
  if (passed === results.length) {
    log('\n🎉 All tests passed! Frontend APIs are ready for integration.', 'green');
    log('\nNext steps:', 'blue');
    log('1. Frontend team can now integrate these endpoints', 'blue');
    log('2. Create some filter data via admin panel', 'blue');
    log('3. Test the complete flow end-to-end', 'blue');
  } else {
    log('\n⚠️  Some tests failed. Please check the errors above.', 'yellow');
    if (failed === results.length) {
      log('🔧 Make sure the server is running and try again.', 'yellow');
    }
  }
  
  process.exit(failed === 0 ? 0 : 1);
}

// Handle process interruption
process.on('SIGINT', () => {
  log('\n\n👋 Test interrupted by user', 'yellow');
  process.exit(1);
});

// Run the tests
main().catch(error => {
  log(`\n💥 Unexpected error: ${error.message}`, 'red');
  process.exit(1);
});
