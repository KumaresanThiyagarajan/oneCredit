const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['new_order', 'order_cancelled', 'payment_completed', 'delivery_completed'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  relatedOrder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  readAt: {
    type: Date
  }
});

// Method to mark notification as read
notificationSchema.methods.markAsRead = function() {
  this.isRead = true;
  this.readAt = Date.now();
  return this.save();
};

// Static method to create new order notification
notificationSchema.statics.createOrderNotification = function(ownerId, order, type = 'new_order') {
  const titles = {
    new_order: '🛍️ New Order Received!',
    order_cancelled: '❌ Order Cancelled',
    payment_completed: '💳 Payment Completed',
    delivery_completed: '📦 Delivery Completed'
  };
  
  const messages = {
    new_order: `New order ${order.orderId} for ₹${order.totalAmount} has been placed.`,
    order_cancelled: `Order ${order.orderId} has been cancelled.`,
    payment_completed: `Payment of ₹${order.totalAmount} for order ${order.orderId} has been completed.`,
    delivery_completed: `Order ${order.orderId} has been delivered successfully.`
  };
  
  return this.create({
    recipient: ownerId,
    type: type,
    title: titles[type],
    message: messages[type],
    relatedOrder: order._id
  });
};

module.exports = mongoose.model('Notification', notificationSchema);