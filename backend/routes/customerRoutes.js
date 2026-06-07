const express = require('express');
const router = express.Router();
const { getNearbyHotels, search, getHotelDetails } = require('../controllers/customerController');

router.get('/hotels/nearby', getNearbyHotels);
router.get('/search', search);
router.get('/hotels/:id', getHotelDetails);

module.exports = router;
