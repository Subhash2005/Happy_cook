const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  fssaiNumber: {
    type: String,
    required: true
  },
  gstNumber: {
    type: String
  },
  address: {
    type: String,
    required: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  openingHours: {
    open: String, // e.g. '08:00'
    close: String // e.g. '22:00'
  },
  isOpen: {
    type: Boolean,
    default: true
  },
  images: [{
    url: String,
    public_id: String
  }],
  rating: {
    type: Number,
    default: 0
  },
  numReviews: {
    type: Number,
    default: 0
  },
  isVerified: {
    type: Boolean,
    default: false // Admin approval
  }
}, {
  timestamps: true
});

hotelSchema.index({ location: '2dsphere' });

const Hotel = mongoose.model('Hotel', hotelSchema);
module.exports = Hotel;
