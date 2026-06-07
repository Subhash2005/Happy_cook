const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Order = require('./models/Order');
const Hotel = require('./models/Hotel');
const User = require('./models/User');

dotenv.config();

const restoreSaiHotel = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    // Find the order
    const order = await Order.findById('6a25b7ac1ad83a04cd72932f');
    if (!order) {
      console.log('Order not found!');
      process.exit(1);
    }

    // Find an owner or create one
    let owner = await User.findOne({ role: 'hotel_owner', name: 'Sai Owner' });
    if (!owner) {
      owner = await User.create({
        name: 'Sai Owner',
        email: 'saiowner@test.com',
        password: 'password123',
        role: 'hotel_owner'
      });
    }

    // Create Sai Hotel at user's actual location
    const saiHotel = await Hotel.create({
      owner: owner._id,
      name: "Sai Hotel",
      fssaiNumber: `FSSAI_SAI`,
      address: `Sai Hotel Address, Chennai`,
      location: {
        type: 'Point',
        coordinates: [80.26236213743084, 13.119555477615277] // Longitude, Latitude
      },
      openingHours: { open: "08:00", close: "23:00" },
      isOpen: true,
      isVerified: true,
      rating: 4.5
    });

    // Update the order's hotel reference
    order.hotel = saiHotel._id;
    await order.save();

    console.log(`Successfully recreated Sai Hotel and attached it back to the order!`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

restoreSaiHotel();
