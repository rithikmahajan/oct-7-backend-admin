#!/usr/bin/env node

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Configuration
const BASE_URL = 'http://localhost:8080/api';
const TEST_RESULTS = [];
const TIMEOUT = 10000; // 10 seconds

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

// Test configuration
const API_TESTS = [
  // Items API
  { method: 'GET', endpoint: '/items', description: 'Get all items', requiresAuth: false },
  { method: 'GET', endpoint: '/items?page=1&limit=5', description: 'Get items with pagination', requiresAuth: false },
  { method: 'POST', endpoint: '/items/filter', description: 'Filter items', requiresAuth: false, data: {} },
  
  // Categories API
  { method: 'GET', endpoint: '/categories', description: 'Get all categories', requiresAuth: false },
  
  // SubCategories API  
  { method: 'GET', endpoint: '/subcategories', description: 'Get all subcategories', requiresAuth: false },
  
  // Filters API
  { method: 'GET', endpoint: '/filters', description: 'Get all filters', requiresAuth: false },
  
  // Item Status Update (test with real item ID)
  { method: 'PUT', endpoint: '/items/{{REAL_ITEM_ID}}/status', description: 'Update item status (no auth)', requiresAuth: false, data: { status: 'draft' }, needsRealItemId: true },
  
  // Health check endpoints (these SHOULD return 401 - that's correct behavior)
  { method: 'GET', endpoint: '/items/statistics', description: 'Get item statistics', requiresAuth: true, expectedStatus: 401 },
  { method: 'GET', endpoint: '/items/scheduled-summary', description: 'Get scheduled items summary', requiresAuth: true, expectedStatus: 401 },
];

// Test helper functions
async function testEndpoint(test) {
  const startTime = Date.now();
  const testResult = {
    ...test,
    success: false,
    status: null,
    responseTime: 0,
    error: null,
    response: null
  };

  try {
    const config = {
      method: test.method,
      url: `${BASE_URL}${test.endpoint}`,
      timeout: TIMEOUT,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (test.data) {
      config.data = test.data;
    }

    if (test.requiresAuth) {
      config.headers.Authorization = 'Bearer test-token'; // Mock token for testing
    }

    console.log(`${colors.blue}Testing:${colors.reset} ${test.method} ${test.endpoint}`);
    
    const response = await axios(config);
    
    testResult.success = true;
    testResult.status = response.status;
    testResult.responseTime = Date.now() - startTime;
    testResult.response = {
      dataType: Array.isArray(response.data) ? 'array' : typeof response.data,
      dataLength: Array.isArray(response.data) ? response.data.length : null,
      keys: typeof response.data === 'object' ? Object.keys(response.data) : null
    };

    console.log(`${colors.green}✅ SUCCESS${colors.reset} - ${response.status} (${testResult.responseTime}ms)`);
    
  } catch (error) {
    testResult.error = {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      data: error.response?.data
    };
    testResult.responseTime = Date.now() - startTime;

    console.log(`${colors.red}❌ FAILED${colors.reset} - ${error.message} (${testResult.responseTime}ms)`);
    if (error.response?.status) {
      console.log(`   Status: ${error.response.status}`);
    }
    if (error.response?.data) {
      console.log(`   Response: ${JSON.stringify(error.response.data, null, 2)}`);
    }
  }

  TEST_RESULTS.push(testResult);
  console.log(''); // Empty line for readability
}

// Backend file analysis
async function analyzeBackendFiles() {
  console.log(`${colors.bold}${colors.blue}📁 ANALYZING BACKEND FILES${colors.reset}\n`);
  
  const analysisResult = {
    routes: [],
    controllers: [],
    models: [],
    middleware: [],
    issues: []
  };

  // Check routes
  const routesDir = path.join(__dirname, 'src', 'routes');
  if (fs.existsSync(routesDir)) {
    const routeFiles = fs.readdirSync(routesDir).filter(f => f.endsWith('.js'));
    analysisResult.routes = routeFiles;
    console.log(`${colors.green}✅ Found ${routeFiles.length} route files:${colors.reset}`);
    routeFiles.forEach(file => console.log(`   - ${file}`));
  } else {
    analysisResult.issues.push('Routes directory not found');
    console.log(`${colors.red}❌ Routes directory not found${colors.reset}`);
  }

  // Check controllers
  const controllersDir = path.join(__dirname, 'src', 'controllers');
  if (fs.existsSync(controllersDir)) {
    const controllerDirs = fs.readdirSync(controllersDir, { withFileTypes: true })
      .filter(dirent => dirent.isDirectory())
      .map(dirent => dirent.name);
    analysisResult.controllers = controllerDirs;
    console.log(`${colors.green}✅ Found ${controllerDirs.length} controller directories:${colors.reset}`);
    controllerDirs.forEach(dir => console.log(`   - ${dir}`));
  } else {
    analysisResult.issues.push('Controllers directory not found');
    console.log(`${colors.red}❌ Controllers directory not found${colors.reset}`);
  }

  // Check models
  const modelsDir = path.join(__dirname, 'src', 'models');
  if (fs.existsSync(modelsDir)) {
    const modelFiles = fs.readdirSync(modelsDir).filter(f => f.endsWith('.js'));
    analysisResult.models = modelFiles;
    console.log(`${colors.green}✅ Found ${modelFiles.length} model files:${colors.reset}`);
    modelFiles.forEach(file => console.log(`   - ${file}`));
  } else {
    analysisResult.issues.push('Models directory not found');
    console.log(`${colors.red}❌ Models directory not found${colors.reset}`);
  }

  // Check index.js
  const indexPath = path.join(__dirname, 'index.js');
  if (fs.existsSync(indexPath)) {
    console.log(`${colors.green}✅ Main index.js found${colors.reset}`);
    
    // Read and analyze index.js
    const indexContent = fs.readFileSync(indexPath, 'utf8');
    const routeMatches = indexContent.match(/app\.use\("\/api\/([^"]+)"/g);
    if (routeMatches) {
      console.log(`${colors.blue}📋 Registered API routes:${colors.reset}`);
      routeMatches.forEach(match => {
        const route = match.match(/"\/api\/([^"]+)"/)[1];
        console.log(`   - /api/${route}`);
      });
    }
  } else {
    analysisResult.issues.push('Main index.js not found');
    console.log(`${colors.red}❌ Main index.js not found${colors.reset}`);
  }

  console.log(''); // Empty line
  return analysisResult;
}

// Check server status
async function checkServerStatus() {
  console.log(`${colors.bold}${colors.blue}🔍 CHECKING SERVER STATUS${colors.reset}\n`);
  
  try {
    const response = await axios.get(`${BASE_URL.replace('/api', '')}`, { timeout: 5000 });
    console.log(`${colors.green}✅ Server is responding${colors.reset}`);
    return true;
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log(`${colors.red}❌ Server is not running on localhost:8080${colors.reset}`);
    } else {
      console.log(`${colors.yellow}⚠️ Server check failed: ${error.message}${colors.reset}`);
    }
    return false;
  }
}

// Database connection check
async function checkDatabaseConnection() {
  console.log(`${colors.bold}${colors.blue}🔍 CHECKING DATABASE CONNECTION${colors.reset}\n`);
  
  try {
    // Try to hit an endpoint that requires database
    const response = await axios.get(`${BASE_URL}/items?limit=1`, { timeout: 5000 });
    console.log(`${colors.green}✅ Database connection working${colors.reset}`);
    return true;
  } catch (error) {
    console.log(`${colors.red}❌ Database connection issue: ${error.message}${colors.reset}`);
    return false;
  }
}

// Main test runner
async function runAllTests() {
  console.log(`${colors.bold}${colors.blue}🚀 STARTING COMPREHENSIVE API TEST${colors.reset}\n`);
  console.log(`Base URL: ${BASE_URL}\n`);

  // Check server status first
  const serverRunning = await checkServerStatus();
  if (!serverRunning) {
    console.log(`${colors.red}${colors.bold}❌ STOPPING TESTS - Server is not running${colors.reset}\n`);
    return;
  }

  console.log(''); // Empty line

  // Check database connection
  await checkDatabaseConnection();
  console.log(''); // Empty line

  // Analyze backend files
  const backendAnalysis = await analyzeBackendFiles();

  // Run API tests
  console.log(`${colors.bold}${colors.blue}🧪 RUNNING API TESTS${colors.reset}\n`);
  
  for (const test of API_TESTS) {
    await testEndpoint(test);
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  // Generate summary
  const passed = TEST_RESULTS.filter(r => r.success).length;
  const failed = TEST_RESULTS.filter(r => !r.success).length;
  const avgResponseTime = Math.round(TEST_RESULTS.reduce((sum, r) => sum + r.responseTime, 0) / TEST_RESULTS.length);

  console.log(`${colors.bold}${colors.blue}📊 TEST SUMMARY${colors.reset}\n`);
  console.log(`Total Tests: ${TEST_RESULTS.length}`);
  console.log(`${colors.green}Passed: ${passed}${colors.reset}`);
  console.log(`${colors.red}Failed: ${failed}${colors.reset}`);
  console.log(`Average Response Time: ${avgResponseTime}ms`);

  if (failed > 0) {
    console.log(`\n${colors.red}${colors.bold}❌ FAILED TESTS:${colors.reset}`);
    TEST_RESULTS.filter(r => !r.success).forEach(test => {
      console.log(`\n${colors.red}❌ ${test.method} ${test.endpoint}${colors.reset}`);
      console.log(`   Description: ${test.description}`);
      console.log(`   Error: ${test.error?.message || 'Unknown error'}`);
      if (test.error?.status) {
        console.log(`   Status: ${test.error.status}`);
      }
    });
  }

  // Backend issues
  if (backendAnalysis.issues.length > 0) {
    console.log(`\n${colors.red}${colors.bold}🔧 BACKEND ISSUES:${colors.reset}`);
    backendAnalysis.issues.forEach(issue => {
      console.log(`${colors.red}❌ ${issue}${colors.reset}`);
    });
  }

  // Save detailed results to file
  const reportPath = path.join(__dirname, 'api-test-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({
    timestamp: new Date().toISOString(),
    summary: { total: TEST_RESULTS.length, passed, failed, avgResponseTime },
    tests: TEST_RESULTS,
    backendAnalysis: backendAnalysis
  }, null, 2));

  console.log(`\n${colors.blue}📄 Detailed report saved to: ${reportPath}${colors.reset}`);
  
  if (failed === 0 && backendAnalysis.issues.length === 0) {
    console.log(`\n${colors.green}${colors.bold}🎉 ALL TESTS PASSED - No issues found!${colors.reset}`);
  } else {
    console.log(`\n${colors.yellow}${colors.bold}⚠️ Some issues detected - Check the details above${colors.reset}`);
  }
}

// Handle script execution
if (require.main === module) {
  runAllTests().catch(error => {
    console.error(`${colors.red}${colors.bold}💥 Test runner crashed: ${error.message}${colors.reset}`);
    process.exit(1);
  });
}

module.exports = { runAllTests, API_TESTS };
