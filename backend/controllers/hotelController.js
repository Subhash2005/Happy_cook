const Hotel = require('../models/Hotel');

// @desc    Register a new hotel
// @route   POST /api/hotels
// @access  Private/Owner
const registerHotel = async (req, res) => {
  try {
    const { name, fssaiNumber, gstNumber, address, location, openingHours } = req.body;

    // Check if user already registered a hotel
    const existingHotel = await Hotel.findOne({ owner: req.user._id });
    if (existingHotel) {
      return res.status(400).json({ message: 'You already have a registered hotel' });
    }

    const hotel = await Hotel.create({
      owner: req.user._id,
      name,
      fssaiNumber,
      gstNumber,
      address,
      location, // Should be { type: 'Point', coordinates: [lng, lat] }
      openingHours
    });

    res.status(201).json(hotel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get owner's hotel details
// @route   GET /api/hotels/my-hotel
// @access  Private/Owner
const getMyHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findOne({ owner: req.user._id });

    if (hotel) {
      res.json(hotel);
    } else {
      res.status(404).json({ message: 'Hotel not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerHotel,
  getMyHotel
};
