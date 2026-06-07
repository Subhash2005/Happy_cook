const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Order = require('./models/Order');
const User = require('./models/User');

dotenv.config();

const cleanOrders = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    
    // Find the user named 'sms'
    const user = await User.findOne({ name: { $regex: /sms/i } });
    
    if (!user) {
      console.log('Could not find user named sms');
      process.exit(1);
    }

    console.log(`Found user: ${user.name} (${user.email})`);

    // Get all orders for this user
    const orders = await Order.find({ user: user._id });
    console.log(`Found ${orders.length} total orders for this user.`);

    let keptCount = 0;
    let deletedCount = 0;

    for (const order of orders) {
      if (order.totalPrice === 10.50 || order.totalPrice === 10.5) {
        console.log(`Keeping order ${order._id} with total 10.50`);
        keptCount++;
      } else {
        await Order.findByIdAndDelete(order._id);
        deletedCount++;
      }
    }

    // If they have no 10.50 orders, maybe we should just create a dummy one?
    if (keptCount === 0) {
      console.log('No order with exactly 10.50 found. We deleted all of them.');
    }

    console.log(`Successfully deleted ${deletedCount} orders. Kept ${keptCount} orders.`);
    process.exit(0);

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

cleanOrders();
