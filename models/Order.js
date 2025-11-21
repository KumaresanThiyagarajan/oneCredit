const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true
  },
  totalPrice: {
    type: Number,
    required: true
  }
});

const deliverySchema = new mongoose.Schema({
  deliveryMan: {
    name: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    vehicleNumber: {
      type: String,
      required: true
    }
  },
  estimatedDeliveryTime: {
    type: Date,
    required: true
  },
  actualDeliveryTime: {
    type: Date
  },
  otp: {
    type: String,
    required: true,
    default: () => Math.floor(1000 + Math.random() * 9000).toString() // 4-digit OTP
  },
  isOtpVerified: {
    type: Boolean,
    default: false
  },
  deliveryAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  }
});

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true,
    default: () => 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5).toUpperCase()
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [orderItemSchema],
  totalAmount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['upi', 'card', 'netbanking', 'cod'],
    required: true
  },
  paymentDetails: {
    transactionId: String,
    upiId: String,
    paymentTime: Date
  },
  shippingAddress: {
    street: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    zipCode: {
      type: String,
      required: true
    },
    country: {
      type: String,
      default: 'India'
    },
    phone: {
      type: String,
      required: true
    }
  },
  delivery: deliverySchema,
  orderDate: {
    type: Date,
    default: Date.now
  },
  confirmedAt: Date,
  packedAt: Date,
  shippedAt: Date,
  deliveredAt: Date,
  cancelledAt: Date,
  cancellationReason: String,
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp before saving
orderSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to confirm order
orderSchema.methods.confirmOrder = function() {
  this.status = 'confirmed';
  this.confirmedAt = Date.now();
  return this.save();
};

// Method to mark as packed
orderSchema.methods.markAsPacked = function() {
  this.status = 'packed';
  this.packedAt = Date.now();
  return this.save();
};

// Method to ship order
orderSchema.methods.shipOrder = function(deliveryDetails) {
  this.status = 'shipped';
  this.shippedAt = Date.now();
  
  if (deliveryDetails) {
    this.delivery = {
      ...deliveryDetails,
      otp: Math.floor(1000 + Math.random() * 9000).toString()
    };
  }
  
  return this.save();
};

// Method to deliver order
orderSchema.methods.deliverOrder = function(otp) {
  if (this.delivery.otp !== otp) {
    throw new Error('Invalid OTP');
  }
  
  this.status = 'delivered';
  this.deliveredAt = Date.now();
  this.delivery.isOtpVerified = true;
  this.delivery.actualDeliveryTime = Date.now();
  
  return this.save();
};

// Method to cancel order
orderSchema.methods.cancelOrder = function(reason) {
  this.status = 'cancelled';
  this.cancelledAt = Date.now();
  this.cancellationReason = reason;
  return this.save();
};

// Virtual for order age in days
orderSchema.virtual('orderAge').get(function() {
  return Math.floor((Date.now() - this.orderDate) / (1000 * 60 * 60 * 24));
});

module.exports = mongoose.model('Order', orderSchema);