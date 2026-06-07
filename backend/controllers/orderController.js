const Order = require('../models/Order');
const Razorpay = require('razorpay');
const crypto = require('crypto');

// Initialize Razorpay
// TODO: Put these in .env
const instance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock_key',
  key_secret: process.env.RAZORPAY_SECRET || 'mock_secret',
});

// @desc    Create new order & initiate Razorpay
// @route   POST /api/orders
// @access  Private/Customer
const addOrderItems = async (req, res) => {
  try {
    const {
      hotel,
      orderItems,
      orderType,
      pickupTime,
      paymentMethod,
      itemsPrice,
      taxPrice,
      totalPrice,
    } = req.body;

    if (orderItems && orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    const order = new Order({
      user: req.user._id,
      hotel,
      orderItems,
      orderType,
      pickupTime,
      paymentMethod,
      itemsPrice,
      taxPrice,
      totalPrice,
    });

    const createdOrder = await order.save();

    // If payment method is Online, create Razorpay order
    if (paymentMethod === 'Online') {
      const razorpayKey = process.env.RAZORPAY_KEY_ID || 'rzp_test_mock_key';
      
      if (razorpayKey === 'rzp_test_mock_key') {
        // Mock successful creation for testing purposes
        return res.status(201).json({
          order: createdOrder,
          razorpayOrderId: 'order_mock_' + Date.now(),
          amount: Math.round(totalPrice * 100),
          currency: 'INR',
          razorpayKeyId: razorpayKey
        });
      }

      const options = {
        amount: Math.round(totalPrice * 100), // amount in smallest currency unit (paise)
        currency: 'INR',
        receipt: createdOrder._id.toString(),
      };

      const razorpayOrder = await instance.orders.create(options);

      res.status(201).json({
        order: createdOrder,
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        razorpayKeyId: razorpayKey
      });
    } else {
      res.status(201).json({ order: createdOrder });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify Razorpay payment
// @route   POST /api/orders/:id/pay
// @access  Private
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;

    const order = await Order.findById(req.params.id);

    if (order) {
      // Verify signature
      const body = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_SECRET || 'mock_secret')
        .update(body.toString())
        .digest('hex');

      if (expectedSignature === razorpay_signature) {
        order.isPaid = true;
        order.paidAt = Date.now();
        order.paymentResult = {
          id: razorpay_payment_id,
          status: 'success',
          update_time: new Date().toISOString(),
          email_address: req.user.email,
        };

        const updatedOrder = await order.save();
        res.json(updatedOrder);
      } else {
        res.status(400).json({ message: 'Invalid payment signature' });
      }
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email').populate('hotel', 'name address');

    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status (Owner action)
// @route   PUT /api/orders/:id/status
// @access  Private/Owner
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id).populate('hotel');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.hotel.owner.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to update this order' });
    }

    order.status = status;
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders for a hotel
// @route   GET /api/orders/hotel
// @access  Private/Owner
const getHotelOrders = async (req, res) => {
  try {
    const hotel = await require('../models/Hotel').findOne({ owner: req.user._id });
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });

    const orders = await Order.find({ hotel: hotel._id }).populate('user', 'name').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addOrderItems,
  getOrderById,
  verifyPayment,
  updateOrderStatus,
  getHotelOrders
};
