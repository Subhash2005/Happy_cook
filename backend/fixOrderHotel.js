const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Order = require('./models/Order');
const Hotel = require('./models/Hotel');

dotenv.config();

const fixOrder = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    // Find the preserved order
    const order = await Order.findById('6a25b7ac1ad83a04cd72932f');
    if (!order) {
      console.log('Order not found!');
      process.exit(1);
    }

    // Grab the first available hotel (e.g., Saravana Bhavan)
    const hotel = await Hotel.findOne();
    if (!hotel) {
      console.log('No hotels found in the database!');
      process.exit(1);
    }

    // Update the order's hotel reference
    order.hotel = hotel._id;
    await order.save();

    console.log(`Successfully attached hotel "${hotel.name}" to the order!`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

fixOrder();
