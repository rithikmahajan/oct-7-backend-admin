/**
 * 🔐 Admin Authentication Helper
 * 
 * This script will authenticate the admin user and set the token in localStorage
 * so that the admin panel can access the orders API.
 */

async function authenticateAdmin() {
  try {
    console.log('🔐 Authenticating admin user...');
    
    const response = await fetch('http://localhost:8001/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        phNo: '7006114695',
        password: 'R@2727thik'
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      // Store the token in localStorage
      localStorage.setItem('authToken', data.data.token);
      localStorage.setItem('userData', JSON.stringify(data.data.user));
      
      console.log('✅ Admin authentication successful!');
      console.log('🔑 Token saved to localStorage:', data.data.token.substring(0, 20) + '...');
      
      // Now test the orders API with the token
      console.log('\n📡 Testing orders API with authentication...');
      
      const ordersResponse = await fetch('http://localhost:8001/api/admin/orders', {
        headers: {
          'Authorization': `Bearer ${data.data.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const ordersData = await ordersResponse.json();
      
      console.log('Orders API Status:', ordersResponse.status);
      console.log('Orders found:', ordersData.data?.length || 0);
      
      if (ordersData.success && ordersData.data?.length > 0) {
        console.log('\n📄 Sample order:');
        const order = ordersData.data[0];
        console.log('- Order ID:', order._id);
        console.log('- Customer:', order.customer?.name);
        console.log('- Status:', order.order_status);
        console.log('- Amount:', order.pricing?.total_amount);
      }
      
      // Reload the page to apply the authentication
      console.log('\n🔄 Please refresh the admin panel page to see the orders.');
      
    } else {
      console.log('❌ Authentication failed:', data.message);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run the authentication
authenticateAdmin();
