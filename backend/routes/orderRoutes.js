const express = require('express');
const router = express.Router();
const { addOrderItems, getOrderById, verifyPayment, updateOrderStatus, getHotelOrders } = require('../controllers/orderController');
const { protect, owner } = require('../middleware/authMiddleware');

router.get('/hotel', protect, owner, getHotelOrders);
router.post('/', protect, addOrderItems);
router.get('/:id', protect, getOrderById);
router.post('/:id/pay', protect, verifyPayment);
router.put('/:id/status', protect, owner, updateOrderStatus);

module.exports = router;
