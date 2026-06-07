const express = require('express');
const router = express.Router();
const { registerHotel, getMyHotel } = require('../controllers/hotelController');
const { protect, owner } = require('../middleware/authMiddleware');

router.post('/', protect, owner, registerHotel);
router.get('/my-hotel', protect, owner, getMyHotel);

module.exports = router;
