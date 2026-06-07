const Dish = require('../models/Dish');
const Hotel = require('../models/Hotel');

// @desc    Add a new dish
// @route   POST /api/dishes
// @access  Private/Owner
const addDish = async (req, res) => {
  try {
    const { name, price, description, category, isVeg, image } = req.body;

    const hotel = await Hotel.findOne({ owner: req.user._id });

    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found. Please register your hotel first.' });
    }

    const dish = await Dish.create({
      hotel: hotel._id,
      name,
      price,
      description,
      category,
      isVeg,
      image
    });

    res.status(201).json(dish);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all dishes for a specific hotel
// @route   GET /api/dishes/hotel/:hotelId
// @access  Public
const getDishesByHotel = async (req, res) => {
  try {
    const dishes = await Dish.find({ hotel: req.params.hotelId });
    res.json(dishes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle dish availability
// @route   PATCH /api/dishes/:id/availability
// @access  Private/Owner
const toggleAvailability = async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);

    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }

    // Verify ownership
    const hotel = await Hotel.findById(dish.hotel);
    if (hotel.owner.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to update this dish' });
    }

    dish.isAvailable = !dish.isAvailable;
    await dish.save();

    res.json({ message: `Dish availability set to ${dish.isAvailable}`, isAvailable: dish.isAvailable });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a dish
// @route   PUT /api/dishes/:id
// @access  Private/Owner
const updateDish = async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);

    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }

    const hotel = await Hotel.findById(dish.hotel);
    if (hotel.owner.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to update this dish' });
    }

    const updatedDish = await Dish.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedDish);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a dish
// @route   DELETE /api/dishes/:id
// @access  Private/Owner
const deleteDish = async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);

    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }

    const hotel = await Hotel.findById(dish.hotel);
    if (hotel.owner.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to delete this dish' });
    }

    await dish.deleteOne();
    res.json({ message: 'Dish removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addDish,
  getDishesByHotel,
  toggleAvailability,
  updateDish,
  deleteDish
};
