// Simple script to check if Shiprocket API lockout has cleared
const fetch = require('node-fetch').default || require('node-fetch') || globalThis.fetch;

const SHIPROCKET_EMAIL = 'contact@yoraa.in';
const SHIPROCKET_PASSWORD = 'BW^54yx*quTPc5W8';
const SHIPROCKET_API_BASE = 'https://apiv2.shiprocket.in/v1/external';

async function checkLockoutStatus() {
  console.log('🔍 Checking Shiprocket API lockout status...');
  console.log('📧 Using API Email:', SHIPROCKET_EMAIL);
  console.log('🔑 Using API Password: [HIDDEN FOR SECURITY]');
  console.log('📅 Current Time:', new Date().toLocaleString());
  
  try {
    const response = await fetch(`${SHIPROCKET_API_BASE}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: SHIPROCKET_EMAIL,
        password: SHIPROCKET_PASSWORD
      }),
    });

    const data = await response.json();
    console.log('📊 Response Status:', response.status);
    
    if (response.status === 400 && data.message && data.message.includes('Too many failed login attempts')) {
      console.log('🔒 Still locked. Message:', data.message);
      console.log('⏰ Please wait and try again in a few minutes...');
    } else if (response.status === 200 && data.token) {
      console.log('🎉 SUCCESS! API authentication working!');
      console.log('✅ Token received successfully');
      console.log('🏢 Company ID:', data.company_id);
      console.log('👤 User ID:', data.id);
      console.log('📝 User Name:', `${data.first_name} ${data.last_name}`);
    } else {
      console.log('📋 Response:', JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkLockoutStatus();
