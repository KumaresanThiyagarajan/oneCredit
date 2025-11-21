const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  category: {
    type: String,
    required: true,
    enum: ['Religious', 'Decorative', 'Historical', 'Modern', 'Classical', 'Abstract']
  },
  material: {
    type: String,
    required: true,
    enum: ['Bronze', 'Marble', 'Stone', 'Wood', 'Clay', 'Metal', 'Resin']
  },
  size: {
    type: String,
    required: true,
    enum: ['Small', 'Medium', 'Large', 'Extra Large']
  },
  dimensions: {
    height: {
      type: Number,
      required: true
    },
    width: {
      type: Number,
      required: true
    },
    depth: {
      type: Number,
      required: true
    },
    unit: {
      type: String,
      enum: ['cm', 'inches'],
      default: 'cm'
    }
  },
  weight: {
    type: Number,
    required: true
  },
  images: [{
    type: String,
    required: true
  }],
  inStock: {
    type: Boolean,
    default: true
  },
  featured: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

productSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Product', productSchema);