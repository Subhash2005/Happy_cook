const express = require('express');
const router = express.Router();
const { addDish, getDishesByHotel, toggleAvailability, updateDish, deleteDish } = require('../controllers/dishController');
const { protect, owner } = require('../middleware/authMiddleware');

router.post('/', protect, owner, addDish);
router.get('/hotel/:hotelId', getDishesByHotel);
router.patch('/:id/availability', protect, owner, toggleAvailability);
router.put('/:id', protect, owner, updateDish);
router.delete('/:id', protect, owner, deleteDish);

module.exports = router;
