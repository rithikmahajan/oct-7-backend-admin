const mongoose = require('mongoose');
require('dotenv').config({ path: './server.env' });

const Order = require('./src/models/Order');

async function testOrderQuery() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/yoraa');
    console.log('✅ Connected to database');

    // Get all orders
    const orders = await Order.find({})
      .populate('items', 'name price image description sku category subCategory')
      .populate('user', 'name email phNo phoneNumber')
      .lean();

    console.log(`\n📄 Found ${orders.length} orders in database`);

    if (orders.length > 0) {
      const order = orders[0];
      console.log('\n🔍 Sample Order Data:');
      console.log('Order ID:', order._id);
      console.log('Razorpay Order ID:', order.razorpay_order_id);
      console.log('Payment Status:', order.payment_status);
      console.log('Order Status:', order.order_status);
      console.log('Total Price:', order.total_price);
      console.log('User populated:', !!order.user);
      console.log('Items populated:', order.items?.length);
      console.log('Item quantities:', order.item_quantities?.length);
      
      if (order.user) {
        console.log('User info:', {
          name: order.user.name,
          email: order.user.email,
          phone: order.user.phNo || order.user.phoneNumber
        });
      }

      if (order.address) {
        console.log('Address info:', {
          firstName: order.address.firstName,
          lastName: order.address.lastName,
          email: order.address.email,
          phone: order.address.phoneNumber
        });
      }

      if (order.item_quantities && order.item_quantities.length > 0) {
        console.log('First item quantity:', order.item_quantities[0]);
      }

      if (order.items && order.items.length > 0) {
        console.log('First item details:', order.items[0]);
      }
    }

    await mongoose.disconnect();
    console.log('\n✅ Database connection closed');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testOrderQuery();
