const jwt = require('jsonwebtoken');

// Simple test for order creation with correct amounts
async function testSimpleOrderCreation() {
  const token = jwt.sign(
    { _id: '68dae3fd47054fe75c651493', email: 'test@example.com' }, 
    'jeN4zIPRB0AWOkx98JQFnIFefuLcjqwk', 
    { expiresIn: '1h' }
  );

  const orderData = {
    amount: 1, // Frontend says ₹1
    cart: [{
      id: "68da56fc0561b958f6694e35",
      name: "Test Product",
      quantity: 1,
      price: 1, // Frontend says ₹1
      size: "SMALL",
      sku: "PRODUCT48-SMALL-1759589167579-0"
    }],
    staticAddress: {
      firstName: "Test",
      lastName: "User",
      address: "123 Test Street",
      city: "Mumbai",
      state: "Maharashtra",
      country: "India",
      pinCode: "400001",
      phoneNumber: "+919876543210",
      email: "test@example.com"
    }
  };

  console.log('🧪 Testing simple order creation...');
  console.log('Frontend sending: ₹1 (amount and item price)');

  try {
    const response = await fetch('http://localhost:8001/api/razorpay/create-order', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(orderData)
    });

    const result = await response.json();
    
    console.log(`Status: ${response.status}`);
    console.log('Response:', JSON.stringify(result, null, 2));

    if (response.status === 200) {
      console.log('\n📊 Amount Analysis:');
      console.log(`Frontend sent: ₹${orderData.amount}`);
      console.log(`Backend calculated: ₹${result.order_details?.calculated_amount}`);
      console.log(`Final amount used: ₹${result.order_details?.final_amount}`);
      console.log(`Razorpay order amount: ₹${result.amount}`);
      
      // Now check what was saved in database
      const orderDetailsResponse = await fetch(`http://localhost:8001/api/orders/${result.database_order_id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (orderDetailsResponse.status === 200) {
        const orderDetails = await orderDetailsResponse.json();
        const order = orderDetails.data;
        
        console.log('\n🗄️ Database Storage:');
        console.log(`Total Price in DB: ₹${order.total_price}`);
        console.log(`Item Price in DB: ₹${order.item_quantities[0]?.price}`);
        
        if (order.total_price === result.order_details?.calculated_amount) {
          console.log('✅ SUCCESS: Database stores calculated amount (correct)');
        } else {
          console.log('❌ ISSUE: Database stores different amount than calculated');
        }
      }
    }

  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testSimpleOrderCreation();
