#!/usr/bin/env node

// Frontend API Connectivity Test Script
const puppeteer = require('puppeteer');
const axios = require('axios');

const FRONTEND_URL = 'http://localhost:3001';
const BACKEND_URL = 'http://localhost:8080';

// Test configuration
const FRONTEND_TESTS = [
  {
    name: 'Page Load Test',
    test: async (page) => {
      await page.goto(FRONTEND_URL);
      await page.waitForSelector('body', { timeout: 10000 });
      const title = await page.title();
      return { success: title.length > 0, details: `Page title: ${title}` };
    }
  },
  {
    name: 'Console Error Check',
    test: async (page) => {
      const consoleErrors = [];
      page.on('console', msg => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });
      
      await page.goto(FRONTEND_URL);
      await page.waitForTimeout(3000); // Wait for initial load and API calls
      
      return { 
        success: consoleErrors.length === 0, 
        details: consoleErrors.length > 0 ? `Errors: ${consoleErrors.join(', ')}` : 'No console errors'
      };
    }
  },
  {
    name: 'Network Request Check',
    test: async (page) => {
      const networkRequests = [];
      const failedRequests = [];
      
      page.on('response', response => {
        const url = response.url();
        if (url.includes(BACKEND_URL)) {
          networkRequests.push({
            url,
            status: response.status(),
            success: response.ok()
          });
          
          if (!response.ok()) {
            failedRequests.push({
              url,
              status: response.status()
            });
          }
        }
      });
      
      await page.goto(FRONTEND_URL);
      await page.waitForTimeout(5000); // Wait for API calls
      
      return {
        success: failedRequests.length === 0,
        details: `Network requests: ${networkRequests.length}, Failed: ${failedRequests.length}`,
        networkRequests,
        failedRequests
      };
    }
  }
];

async function checkServersRunning() {
  console.log('🔍 Checking if servers are running...\n');
  
  // Check frontend
  try {
    await axios.get(FRONTEND_URL, { timeout: 5000 });
    console.log('✅ Frontend server is running');
  } catch (error) {
    console.log('❌ Frontend server is not running');
    return false;
  }
  
  // Check backend
  try {
    await axios.get(`${BACKEND_URL}/api/items?limit=1`, { timeout: 5000 });
    console.log('✅ Backend server is running');
  } catch (error) {
    console.log('❌ Backend server is not running');
    return false;
  }
  
  console.log('');
  return true;
}

async function runFrontendTests() {
  console.log('🚀 Starting Frontend Connectivity Tests\n');
  
  const serversRunning = await checkServersRunning();
  if (!serversRunning) {
    console.log('❌ Cannot run tests - servers are not running');
    return;
  }
  
  let browser;
  try {
    browser = await puppeteer.launch({ 
      headless: false, // Set to true for headless mode
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    
    // Enable console logging
    page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    
    const results = [];
    
    for (const testCase of FRONTEND_TESTS) {
      console.log(`🧪 Running: ${testCase.name}`);
      
      try {
        const result = await testCase.test(page);
        results.push({
          name: testCase.name,
          ...result
        });
        
        if (result.success) {
          console.log(`✅ ${testCase.name}: ${result.details}`);
        } else {
          console.log(`❌ ${testCase.name}: ${result.details}`);
        }
      } catch (error) {
        results.push({
          name: testCase.name,
          success: false,
          details: error.message
        });
        console.log(`❌ ${testCase.name}: ${error.message}`);
      }
      
      console.log('');
    }
    
    // Summary
    const passed = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    
    console.log('📊 Frontend Test Summary:');
    console.log(`Total: ${results.length}, Passed: ${passed}, Failed: ${failed}\n`);
    
    // Show detailed network information
    const networkResult = results.find(r => r.name === 'Network Request Check');
    if (networkResult && networkResult.networkRequests) {
      console.log('🌐 Network Request Details:');
      networkResult.networkRequests.forEach(req => {
        const status = req.success ? '✅' : '❌';
        console.log(`${status} ${req.status} - ${req.url}`);
      });
      console.log('');
    }
    
    if (failed > 0) {
      console.log('❌ Issues detected in frontend connectivity');
      results.filter(r => !r.success).forEach(result => {
        console.log(`- ${result.name}: ${result.details}`);
      });
    } else {
      console.log('🎉 All frontend connectivity tests passed!');
    }
    
  } catch (error) {
    console.error('💥 Frontend test failed:', error.message);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// Install puppeteer if not available and run tests
async function main() {
  try {
    await runFrontendTests();
  } catch (error) {
    if (error.message.includes('puppeteer')) {
      console.log('📦 Puppeteer not found. Install it with: npm install puppeteer');
      console.log('⚠️  Skipping browser-based tests, running basic connectivity check...\n');
      
      // Fallback to basic connectivity check
      const serversRunning = await checkServersRunning();
      if (serversRunning) {
        console.log('🎉 Basic connectivity check passed!');
      }
    } else {
      console.error('💥 Test failed:', error.message);
    }
  }
}

if (require.main === module) {
  main();
}

module.exports = { runFrontendTests };
