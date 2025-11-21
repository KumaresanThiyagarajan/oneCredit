const express = require('express');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { authenticateToken, requireOwner, requireCustomer } = require('../middleware/auth');
const router = express.Router();

// ================================
// ORDER ROUTES - CUSTOMER
// ================================

// @desc    Create new order from cart
// @route   POST /api/orders/checkout
router.post('/checkout', authenticateToken, requireCustomer, async (req, res) => {
  try {
    const { paymentMethod, shippingAddress, upiId } = req.body;
    
    if (!paymentMethod || !shippingAddress) {
      return res.status(400).json({ 
        success: false, 
        message: 'Payment method and shipping address are required' 
      });
    }
    
    if (!shippingAddress.street || !shippingAddress.city || !shippingAddress.state || 
        !shippingAddress.zipCode || !shippingAddress.phone) {
      return res.status(400).json({ 
        success: false, 
        message: 'Complete shipping address with phone is required' 
      });
    }
    
    // Get user's cart
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Cart is empty' 
      });
    }
    
    // Verify all products are still in stock
    for (const item of cart.items) {
      if (!item.product.inStock) {
        return res.status(400).json({ 
          success: false, 
          message: `${item.product.name} is no longer in stock` 
        });
      }
    }
    
    // Create order items
    const orderItems = cart.items.map(item => ({
      product: item.product._id,
      quantity: item.quantity,
      price: item.price,
      totalPrice: item.price * item.quantity
    }));
    
    // Create order
    const order = new Order({
      customer: req.user._id,
      items: orderItems,
      totalAmount: cart.totalAmount,
      paymentMethod,
      paymentDetails: {
        upiId: paymentMethod === 'upi' ? upiId : undefined,
        transactionId: 'TXN-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6).toUpperCase()
      },
      shippingAddress
    });
    
    await order.save();
    
    // Clear cart after successful order
    await cart.clearCart();
    
    // Find owner to send notification
    const owner = await User.findOne({ role: 'owner' });
    if (owner) {
      await Notification.createOrderNotification(owner._id, order, 'new_order');
    }
    
    await order.populate(['customer', 'items.product']);
    
    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order
    });
    
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during checkout' 
    });
  }
});

// @desc    Simulate UPI payment
// @route   POST /api/orders/:orderId/pay
router.post('/:orderId/pay', authenticateToken, requireCustomer, async (req, res) => {
  try {
    const { upiPin } = req.body;
    
    if (!upiPin || upiPin.length !== 4 || !/^\d+$/.test(upiPin)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Valid 4-digit UPI PIN is required' 
      });
    }
    
    const order = await Order.findById(req.params.orderId).populate(['customer', 'items.product']);
    
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }
    
    if (order.customer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: 'Unauthorized access to this order' 
      });
    }
    
    if (order.paymentStatus === 'completed') {
      return res.status(400).json({ 
        success: false, 
        message: 'Payment already completed' 
      });
    }
    
    // Simulate payment processing (always succeeds for demo)
    order.paymentStatus = 'completed';
    order.paymentDetails.paymentTime = Date.now();
    
    await order.save();
    
    // Notify owner
    const owner = await User.findOne({ role: 'owner' });
    if (owner) {
      await Notification.createOrderNotification(owner._id, order, 'payment_completed');
    }
    
    res.json({
      success: true,
      message: 'Payment completed successfully',
      order
    });
    
  } catch (error) {
    console.error('Payment error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during payment' 
    });
  }
});

// @desc    Get customer's orders
// @route   GET /api/orders/my-orders
router.get('/my-orders', authenticateToken, requireCustomer, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    let query = { customer: req.user._id };
    if (status && status !== 'all') {
      query.status = status;
    }
    
    const skip = (page - 1) * limit;
    
    const orders = await Order.find(query)
      .populate('items.product')
      .sort({ orderDate: -1 })
      .limit(parseInt(limit))
      .skip(skip);
    
    const total = await Order.countDocuments(query);
    
    res.json({
      success: true,
      orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalOrders: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
    
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching orders' 
    });
  }
});

// @desc    Get single order details
// @route   GET /api/orders/:orderId
router.get('/:orderId', authenticateToken, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId)
      .populate(['customer', 'items.product']);
    
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }
    
    // Check if user has permission to view this order
    if (req.user.role === 'customer' && order.customer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: 'Unauthorized access to this order' 
      });
    }
    
    res.json({
      success: true,
      order
    });
    
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching order' 
    });
  }
});

// @desc    Verify OTP for delivery
// @route   POST /api/orders/:orderId/verify-delivery
router.post('/:orderId/verify-delivery', authenticateToken, requireCustomer, async (req, res) => {
  try {
    const { otp } = req.body;
    
    if (!otp) {
      return res.status(400).json({ 
        success: false, 
        message: 'OTP is required' 
      });
    }
    
    const order = await Order.findById(req.params.orderId).populate(['customer', 'items.product']);
    
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }
    
    if (order.customer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: 'Unauthorized access to this order' 
      });
    }
    
    if (order.status !== 'shipped') {
      return res.status(400).json({ 
        success: false, 
        message: 'Order is not in shipped status' 
      });
    }
    
    await order.deliverOrder(otp);
    
    // Notify owner
    const owner = await User.findOne({ role: 'owner' });
    if (owner) {
      await Notification.createOrderNotification(owner._id, order, 'delivery_completed');
    }
    
    res.json({
      success: true,
      message: 'Order delivered successfully',
      order
    });
    
  } catch (error) {
    console.error('Verify delivery error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Server error during delivery verification' 
    });
  }
});

// ================================
// ORDER ROUTES - OWNER
// ================================

// @desc    Get all orders (Owner only)
// @route   GET /api/orders/admin/all
router.get('/admin/all', authenticateToken, requireOwner, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    
    let query = {};
    if (status && status !== 'all') {
      query.status = status;
    }
    
    if (search) {
      query.$or = [
        { orderId: { $regex: search, $options: 'i' } }
      ];
    }
    
    const skip = (page - 1) * limit;
    
    const orders = await Order.find(query)
      .populate(['customer', 'items.product'])
      .sort({ orderDate: -1 })
      .limit(parseInt(limit))
      .skip(skip);
    
    const total = await Order.countDocuments(query);
    
    // Get order statistics
    const stats = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$totalAmount' }
        }
      }
    ]);
    
    res.json({
      success: true,
      orders,
      stats,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalOrders: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
    
  } catch (error) {
    console.error('Get admin orders error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching orders' 
    });
  }
});

// @desc    Confirm order (Owner only)
// @route   PUT /api/orders/:orderId/confirm
router.put('/:orderId/confirm', authenticateToken, requireOwner, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId).populate(['customer', 'items.product']);
    
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }
    
    if (order.status !== 'pending') {
      return res.status(400).json({ 
        success: false, 
        message: 'Order is not in pending status' 
      });
    }
    
    if (order.paymentStatus !== 'completed') {
      return res.status(400).json({ 
        success: false, 
        message: 'Payment must be completed before confirming order' 
      });
    }
    
    await order.confirmOrder();
    
    res.json({
      success: true,
      message: 'Order confirmed successfully',
      order
    });
    
  } catch (error) {
    console.error('Confirm order error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while confirming order' 
    });
  }
});

// @desc    Mark order as packed (Owner only)
// @route   PUT /api/orders/:orderId/pack
router.put('/:orderId/pack', authenticateToken, requireOwner, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId).populate(['customer', 'items.product']);
    
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }
    
    if (order.status !== 'confirmed') {
      return res.status(400).json({ 
        success: false, 
        message: 'Order must be confirmed before packing' 
      });
    }
    
    await order.markAsPacked();
    
    res.json({
      success: true,
      message: 'Order marked as packed successfully',
      order
    });
    
  } catch (error) {
    console.error('Pack order error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while packing order' 
    });
  }
});

// @desc    Ship order with delivery details (Owner only)
// @route   PUT /api/orders/:orderId/ship
router.put('/:orderId/ship', authenticateToken, requireOwner, async (req, res) => {
  try {
    const { deliveryMan, estimatedDeliveryTime } = req.body;
    
    if (!deliveryMan || !deliveryMan.name || !deliveryMan.phone || !deliveryMan.vehicleNumber || !estimatedDeliveryTime) {
      return res.status(400).json({ 
        success: false, 
        message: 'Delivery man details and estimated delivery time are required' 
      });
    }
    
    const order = await Order.findById(req.params.orderId).populate(['customer', 'items.product']);
    
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }
    
    if (order.status !== 'packed') {
      return res.status(400).json({ 
        success: false, 
        message: 'Order must be packed before shipping' 
      });
    }
    
    const deliveryDetails = {
      deliveryMan,
      estimatedDeliveryTime: new Date(estimatedDeliveryTime),
      deliveryAddress: order.shippingAddress
    };
    
    await order.shipOrder(deliveryDetails);
    
    res.json({
      success: true,
      message: 'Order shipped successfully',
      order,
      deliveryDetails: {
        otp: order.delivery.otp,
        deliveryMan: order.delivery.deliveryMan,
        estimatedDeliveryTime: order.delivery.estimatedDeliveryTime
      }
    });
    
  } catch (error) {
    console.error('Ship order error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while shipping order' 
    });
  }
});

module.exports = router;