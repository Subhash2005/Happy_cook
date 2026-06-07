const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Hotel = require('./models/Hotel');
const Dish = require('./models/Dish');

// Load env vars
dotenv.config();

// ==========================================
// IMPORTANT: ENTER YOUR REAL COORDINATES HERE
// Find your coordinates on Google Maps by right-clicking your location
// ==========================================
const MY_LATITUDE = 13.119555477615277;  // REPLACE THIS
const MY_LONGITUDE = 80.26236213743084; // REPLACE THIS
// ==========================================

const dummyLocations = [
  // 3 locations near you (slightly offset to simulate nearby places)
  { lat: MY_LATITUDE + 0.01, lng: MY_LONGITUDE + 0.01, name: "Saravana Bhavan" },
  { lat: MY_LATITUDE - 0.01, lng: MY_LONGITUDE - 0.01, name: "Sangeetha Veg Restaurant" },
  { lat: MY_LATITUDE + 0.005, lng: MY_LONGITUDE - 0.005, name: "Adyar Ananda Bhavan (A2B)" },

  // 7 locations far away (other cities/countries)
  { lat: 28.6139, lng: 77.2090, name: "Delhi Darbar" }, // Delhi
  { lat: 19.0760, lng: 72.8777, name: "Mumbai Spice" }, // Mumbai
  { lat: 40.7128, lng: -74.0060, name: "New York Bites" }, // New York
  { lat: 51.5074, lng: -0.1278, name: "London Taste" }, // London
  { lat: 35.6762, lng: 139.6503, name: "Tokyo Sushi" }, // Tokyo
  { lat: -33.8688, lng: 151.2093, name: "Sydney Grill" }, // Sydney
  { lat: 48.8566, lng: 2.3522, name: "Paris Cafe" }, // Paris
];

const menuItems = [
  { name: "Butter Chicken", price: 250, category: "Main Course", isVeg: false },
  { name: "Paneer Tikka", price: 200, category: "Starter", isVeg: true },
  { name: "Masala Dosa", price: 100, category: "Breakfast", isVeg: true },
  { name: "Chicken Biryani", price: 300, category: "Main Course", isVeg: false },
  { name: "Garlic Naan", price: 50, category: "Breads", isVeg: true },
  { name: "Dal Makhani", price: 180, category: "Main Course", isVeg: true },
  { name: "Tandoori Chicken", price: 280, category: "Starter", isVeg: false },
  { name: "Gulab Jamun", price: 80, category: "Dessert", isVeg: true },
  { name: "Mango Lassi", price: 60, category: "Beverage", isVeg: true },
  { name: "Veg Hakka Noodles", price: 150, category: "Main Course", isVeg: true }
];

const seedDB = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!');

    console.log('Clearing old dummy data...');
    // Wipe the DB first so we don't have duplicate dummy data
    await Dish.deleteMany({});
    await Hotel.deleteMany({});
    await User.deleteMany({ email: { $regex: 'owner[0-9]+@test.com' } });

    console.log('Creating 10 dummy hotels...');

    for (let i = 0; i < dummyLocations.length; i++) {
      const loc = dummyLocations[i];

      // 1. Create a dummy owner for the hotel
      const owner = await User.create({
        name: `Owner ${i + 1}`,
        email: `owner${i + 1}@test.com`,
        password: 'password123',
        role: 'hotel_owner'
      });

      // 2. Create the hotel
      const hotel = await Hotel.create({
        owner: owner._id,
        name: loc.name,
        fssaiNumber: `FSSAI${Math.floor(Math.random() * 1000000)}`,
        address: `${loc.name} Address, City`,
        location: {
          type: 'Point',
          coordinates: [loc.lng, loc.lat] // MongoDB requires [longitude, latitude]
        },
        openingHours: { open: "08:00", close: "23:00" },
        isOpen: true,
        isVerified: true,
        rating: (Math.random() * 2 + 3).toFixed(1) // Random rating between 3.0 and 5.0
      });

      // 3. Create 10 dishes for this hotel
      for (const item of menuItems) {
        await Dish.create({
          hotel: hotel._id,
          name: item.name,
          description: `Delicious ${item.name} prepared fresh.`,
          price: item.price,
          category: item.category,
          isVeg: item.isVeg,
          isAvailable: true,
          preparationTime: 20
        });
      }

      console.log(`Created hotel: ${hotel.name} with 10 dishes.`);
    }

    console.log('Successfully seeded database!');
    process.exit();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
