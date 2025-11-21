const express = require('express');
const multer = require('multer');
const path = require('path');
const Product = require('../models/Product');
const { ensureAdmin } = require('../config/auth');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// @desc    Show admin dashboard
// @route   GET /admin/dashboard
router.get('/dashboard', ensureAdmin, async (req, res) => {
  try {
    const products = await Product.find().populate('createdBy').sort({ createdAt: -1 });
    const totalProducts = await Product.countDocuments();
    const inStockProducts = await Product.countDocuments({ inStock: true });
    const featuredProducts = await Product.countDocuments({ featured: true });
    
    res.render('admin/dashboard', {
      products,
      stats: {
        total: totalProducts,
        inStock: inStockProducts,
        featured: featuredProducts
      },
      user: req.user
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { message: 'Server Error', error });
  }
});

// @desc    Show add product form
// @route   GET /admin/products/add
router.get('/products/add', ensureAdmin, (req, res) => {
  res.render('admin/add-product', { user: req.user });
});

// @desc    Add new product
// @route   POST /admin/products
router.post('/products', ensureAdmin, upload.array('images', 5), async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      material,
      height,
      width,
      depth,
      unit,
      weight,
      inStock,
      featured
    } = req.body;

    const images = req.files.map(file => `/uploads/${file.filename}`);

    const product = new Product({
      name,
      description,
      price: parseFloat(price),
      category,
      material,
      dimensions: {
        height: parseFloat(height),
        width: parseFloat(width),
        depth: parseFloat(depth),
        unit
      },
      weight: parseFloat(weight),
      images,
      inStock: inStock === 'on',
      featured: featured === 'on',
      createdBy: req.user._id
    });

    await product.save();
    req.flash('success', 'Product added successfully!');
    res.redirect('/admin/dashboard');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Error adding product');
    res.redirect('/admin/products/add');
  }
});

// @desc    Show edit product form
// @route   GET /admin/products/edit/:id
router.get('/products/edit/:id', ensureAdmin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      req.flash('error', 'Product not found');
      return res.redirect('/admin/dashboard');
    }
    res.render('admin/edit-product', { product, user: req.user });
  } catch (error) {
    console.error(error);
    req.flash('error', 'Error loading product');
    res.redirect('/admin/dashboard');
  }
});

// @desc    Update product
// @route   PUT /admin/products/:id
router.put('/products/:id', ensureAdmin, upload.array('images', 5), async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      material,
      height,
      width,
      depth,
      unit,
      weight,
      inStock,
      featured
    } = req.body;

    let updateData = {
      name,
      description,
      price: parseFloat(price),
      category,
      material,
      dimensions: {
        height: parseFloat(height),
        width: parseFloat(width),
        depth: parseFloat(depth),
        unit
      },
      weight: parseFloat(weight),
      inStock: inStock === 'on',
      featured: featured === 'on'
    };

    // If new images are uploaded, add them
    if (req.files && req.files.length > 0) {
      const images = req.files.map(file => `/uploads/${file.filename}`);
      updateData.images = images;
    }

    await Product.findByIdAndUpdate(req.params.id, updateData);
    req.flash('success', 'Product updated successfully!');
    res.redirect('/admin/dashboard');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Error updating product');
    res.redirect('/admin/dashboard');
  }
});

// @desc    Delete product
// @route   DELETE /admin/products/:id
router.delete('/products/:id', ensureAdmin, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    req.flash('success', 'Product deleted successfully!');
    res.redirect('/admin/dashboard');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Error deleting product');
    res.redirect('/admin/dashboard');
  }
});

module.exports = router;