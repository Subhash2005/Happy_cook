const express = require('express');
const router = express.Router();
const { getUserProfile, getMyOrders, updatePushToken } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/profile', protect, getUserProfile);
router.get('/orders', protect, getMyOrders);
router.put('/push-token', protect, updatePushToken);

module.exports = router;
