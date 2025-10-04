#!/usr/bin/env node
/**
 * Razorpay Configuration Diagnostic Tool
 * This script helps identify Razorpay configuration issues
 */

const fs = require('fs');
const path = require('path');

function checkRazorpayConfig() {
    console.log('🔍 RAZORPAY CONFIGURATION DIAGNOSTICS\n');
    
    // Check server.env file
    const envPath = path.join(__dirname, 'server.env');
    
    if (!fs.existsSync(envPath)) {
        console.log('❌ server.env file not found!');
        return;
    }
    
    const envContent = fs.readFileSync(envPath, 'utf8');
    const lines = envContent.split('\n');
    
    let razorpayKeyId = null;
    let razorpayKeySecret = null;
    
    lines.forEach(line => {
        if (line.startsWith('RAZORPAY_KEY_ID=')) {
            razorpayKeyId = line.split('=')[1].replace(/"/g, '');
        }
        if (line.startsWith('RAZORPAY_KEY_SECRET=')) {
            razorpayKeySecret = line.split('=')[1].replace(/"/g, '');
        }
    });
    
    console.log('📋 BACKEND CONFIGURATION (from server.env):');
    console.log(`Key ID: ${razorpayKeyId || 'NOT FOUND'}`);
    console.log(`Key Secret: ${razorpayKeySecret ? razorpayKeySecret.substring(0, 8) + '...' : 'NOT FOUND'}`);
    
    // Determine if test or live
    const isTestKey = razorpayKeyId && razorpayKeyId.includes('test');
    const isLiveKey = razorpayKeyId && razorpayKeyId.includes('live');
    
    console.log(`\n🏷️ KEY TYPE DETECTION:`);
    console.log(`Is Test Key: ${isTestKey ? '✅ YES' : '❌ NO'}`);
    console.log(`Is Live Key: ${isLiveKey ? '⚠️ YES' : '✅ NO'}`);
    
    console.log(`\n🔍 ISSUE ANALYSIS:`);
    
    // The frontend key from the error report
    const frontendKey = 'rzp_test_9WNhUijdgxSon5';
    console.log(`Frontend Key (from error): ${frontendKey}`);
    console.log(`Backend Key (from env): ${razorpayKeyId}`);
    
    const keysMatch = frontendKey === razorpayKeyId;
    console.log(`\n🎯 KEY MATCH STATUS: ${keysMatch ? '✅ MATCHED' : '❌ MISMATCH DETECTED!'}`);
    
    if (!keysMatch) {
        console.log('\n🚨 CRITICAL ISSUE IDENTIFIED:');
        console.log('❌ Frontend and Backend Razorpay keys DO NOT MATCH!');
        console.log('❌ This is why Error Code 1 occurs in payment gateway');
        console.log('\n🛠️ SOLUTION:');
        console.log('1. Update server.env with the correct test key:');
        console.log(`   RAZORPAY_KEY_ID=${frontendKey}`);
        console.log('2. Get the corresponding test secret from Razorpay Dashboard');
        console.log('3. Restart the backend server');
        console.log('\n⚠️ OR update frontend to use the backend key (not recommended for test mode)');
    } else {
        console.log('\n✅ Keys match - configuration looks good!');
        console.log('🔍 The issue might be elsewhere. Check:');
        console.log('1. Razorpay account status');
        console.log('2. API key permissions');
        console.log('3. Network connectivity');
    }
    
    console.log('\n📊 RECOMMENDATIONS:');
    if (isLiveKey) {
        console.log('⚠️ WARNING: Using LIVE keys in development!');
        console.log('💡 Switch to TEST mode for development:');
        console.log('   - Login to Razorpay Dashboard');
        console.log('   - Switch to Test Mode');
        console.log('   - Copy Test API credentials');
        console.log('   - Update server.env file');
    } else if (isTestKey) {
        console.log('✅ Using TEST keys - perfect for development');
        console.log('💡 For production deployment:');
        console.log('   - Switch to LIVE keys');
        console.log('   - Update environment variables');
        console.log('   - Test thoroughly before going live');
    }
}

// Run the diagnostic
checkRazorpayConfig();
