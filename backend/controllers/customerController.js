const Hotel = require('../models/Hotel');
const Dish = require('../models/Dish');

// @desc    Get nearby hotels
// @route   GET /api/customer/hotels/nearby
// @access  Public
const getNearbyHotels = async (req, res) => {
  try {
    const lng = parseFloat(req.query.lng);
    const lat = parseFloat(req.query.lat);
    const maxDistance = parseFloat(req.query.distance) || 5000; // Default 5km

    if (!lng || !lat) {
      return res.status(400).json({ message: 'Longitude and latitude are required' });
    }

    const hotels = await Hotel.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [lng, lat]
          },
          $maxDistance: maxDistance
        }
      },
      isOpen: true
      // isVerified: true // Temporarily disabled so new test hotels show up instantly
    });

    res.json(hotels);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Search dishes and hotels
// @route   GET /api/customer/search
// @access  Public
const search = async (req, res) => {
  try {
    const keyword = req.query.q
      ? {
          name: {
            $regex: req.query.q,
            $options: 'i',
          },
        }
      : {};

    const category = req.query.category ? { category: req.query.category } : {};
    const isVeg = req.query.isVeg !== undefined ? { isVeg: req.query.isVeg === 'true' } : {};

    // Find dishes matching criteria
    const dishes = await Dish.find({ ...keyword, ...category, ...isVeg, isAvailable: true }).populate('hotel', 'name location rating');

    // Find hotels matching criteria
    const hotels = await Hotel.find({ ...keyword, isOpen: true });

    res.json({ dishes, hotels });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get hotel details including menu
// @route   GET /api/customer/hotels/:id
// @access  Public
const getHotelDetails = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }

    const dishes = await Dish.find({ hotel: hotel._id, isAvailable: true });

    res.json({ hotel, menu: dishes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getNearbyHotels,
  search,
  getHotelDetails
};
