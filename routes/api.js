const express = require('express');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { authenticateToken, requireOwner, requireCustomer } = require('../middleware/auth');
const router = express.Router();

// ================================
// PRODUCT ROUTES
// ================================

// @desc    Get all products (public)
// @route   GET /api/products
router.get('/products', async (req, res) => {
  try {
    const { category, material, size, search, sort = 'createdAt', order = 'desc', limit = 20, page = 1 } = req.query;
    
    let query = { inStock: true };
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (material && material !== 'all') {
      query.material = material;
    }
    
    if (size && size !== 'all') {
      query.size = size;
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { size: { $regex: search, $options: 'i' } }
      ];
    }
    
    const sortOrder = order === 'asc' ? 1 : -1;
    const skip = (page - 1) * limit;
    
    const products = await Product.find(query)
      .sort({ [sort]: sortOrder })
      .limit(parseInt(limit))
      .skip(skip)
      .populate('createdBy', 'name');
    
    const total = await Product.countDocuments(query);
    
    res.json({
      success: true,
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalProducts: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
    
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching products' 
    });
  }
});

// @desc    Get single product
// @route   GET /api/products/:id
router.get('/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('createdBy', 'name');
    
    if (!product) {
      return res.status(404).json({ 
        success: false, 
        message: 'Product not found' 
      });
    }
    
    res.json({
      success: true,
      product
    });
    
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching product' 
    });
  }
});

// @desc    Create new product (Owner only)
// @route   POST /api/products
router.post('/products', authenticateToken, requireOwner, async (req, res) => {
  try {
    const {
      name, description, price, category, material, size,
      dimensions, weight, images, inStock, featured
    } = req.body;
    
    if (!name || !description || !price || !category || !material || !size || !dimensions || !weight || !images || images.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide all required product details including size' 
      });
    }
    
    const product = new Product({
      name,
      description,
      price,
      category,
      material,
      size,
      dimensions,
      weight,
      images,
      inStock: inStock !== undefined ? inStock : true,
      featured: featured !== undefined ? featured : false,
      createdBy: req.user._id
    });
    
    await product.save();
    await product.populate('createdBy', 'name');
    
    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product
    });
    
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while creating product' 
    });
  }
});

// @desc    Update product (Owner only)
// @route   PUT /api/products/:id
router.put('/products/:id', authenticateToken, requireOwner, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ 
        success: false, 
        message: 'Product not found' 
      });
    }
    
    const allowedUpdates = [
      'name', 'description', 'price', 'category', 'material', 'size',
      'dimensions', 'weight', 'images', 'inStock', 'featured'
    ];
    
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });
    
    await product.save();
    await product.populate('createdBy', 'name');
    
    res.json({
      success: true,
      message: 'Product updated successfully',
      product
    });
    
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while updating product' 
    });
  }
});

// @desc    Delete product (Owner only)
// @route   DELETE /api/products/:id
router.delete('/products/:id', authenticateToken, requireOwner, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ 
        success: false, 
        message: 'Product not found' 
      });
    }
    
    await Product.findByIdAndDelete(req.params.id);
    
    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
    
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while deleting product' 
    });
  }
});

// ================================
// CART ROUTES
// ================================

// @desc    Get user's cart
// @route   GET /api/cart
router.get('/cart', authenticateToken, requireCustomer, async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
      await cart.save();
    }
    
    res.json({
      success: true,
      cart
    });
    
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching cart' 
    });
  }
});

// @desc    Add item to cart
// @route   POST /api/cart/add
router.post('/cart/add', authenticateToken, requireCustomer, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    
    if (!productId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Product ID is required' 
      });
    }
    
    const product = await Product.findById(productId);
    if (!product || !product.inStock) {
      return res.status(404).json({ 
        success: false, 
        message: 'Product not found or out of stock' 
      });
    }
    
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }
    
    await cart.addItem(productId, quantity, product.price);
    await cart.populate('items.product');
    
    res.json({
      success: true,
      message: 'Item added to cart',
      cart
    });
    
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while adding to cart' 
    });
  }
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/update
router.put('/cart/update', authenticateToken, requireCustomer, async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    
    if (!productId || !quantity || quantity < 1) {
      return res.status(400).json({ 
        success: false, 
        message: 'Valid product ID and quantity are required' 
      });
    }
    
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ 
        success: false, 
        message: 'Cart not found' 
      });
    }
    
    await cart.updateQuantity(productId, quantity);
    await cart.populate('items.product');
    
    res.json({
      success: true,
      message: 'Cart updated successfully',
      cart
    });
    
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Server error while updating cart' 
    });
  }
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/remove/:productId
router.delete('/cart/remove/:productId', authenticateToken, requireCustomer, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ 
        success: false, 
        message: 'Cart not found' 
      });
    }
    
    await cart.removeItem(req.params.productId);
    await cart.populate('items.product');
    
    res.json({
      success: true,
      message: 'Item removed from cart',
      cart
    });
    
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while removing from cart' 
    });
  }
});

// @desc    Clear cart
// @route   DELETE /api/cart/clear
router.delete('/cart/clear', authenticateToken, requireCustomer, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ 
        success: false, 
        message: 'Cart not found' 
      });
    }
    
    await cart.clearCart();
    
    res.json({
      success: true,
      message: 'Cart cleared successfully',
      cart
    });
    
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while clearing cart' 
    });
  }
});

module.exports = router;