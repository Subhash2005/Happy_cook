const mongoose = require('mongoose');

const dishSchema = new mongoose.Schema({
  hotel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hotel',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  description: {
    type: String
  },
  category: {
    type: String, // e.g., 'Starters', 'Main Course', 'Desserts'
    required: true
  },
  isVeg: {
    type: Boolean,
    required: true
  },
  image: {
    url: String,
    public_id: String
  },
  isAvailable: {
    type: Boolean,
    default: true // Owner toggles this daily
  }
}, {
  timestamps: true
});

const Dish = mongoose.model('Dish', dishSchema);
module.exports = Dish;
