const express = require('express');
const Product = require('../models/Product');
const { ensureGuest } = require('../config/auth');
const router = express.Router();

// @desc    Show homepage (main landing page)
// @route   GET /
router.get('/', (req, res) => {
  res.sendFile('index.html', { root: './public' });
});

// @desc    Show products homepage
// @route   GET /products-home
router.get('/products-home', async (req, res) => {
  try {
    const featuredProducts = await Product.find({ featured: true, inStock: true }).limit(6);
    const allProducts = await Product.find({ inStock: true }).sort({ createdAt: -1 }).limit(12);
    
    res.render('index', {
      featuredProducts,
      allProducts,
      user: req.user
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { message: 'Server Error', error });
  }
});

// @desc    Show customer login page
// @route   GET /customer-login
router.get('/customer-login', (req, res) => {
  res.sendFile('customer-login.html', { root: './public' });
});

// @desc    Show owner login page
// @route   GET /owner-login
router.get('/owner-login', (req, res) => {
  res.sendFile('owner-login.html', { root: './public' });
});

// @desc    Show original login page (legacy)
// @route   GET /login
router.get('/login', ensureGuest, (req, res) => {
  res.render('login');
});

// @desc    Show all products
// @route   GET /products
router.get('/products', async (req, res) => {
  try {
    const { category, material, size, sort } = req.query;
    let filter = { inStock: true };
    
    if (category && category !== 'all') {
      filter.category = category;
    }
    
    if (material && material !== 'all') {
      filter.material = material;
    }
    
    if (size && size !== 'all') {
      filter.size = size;
    }
    
    let sortOptions = {};
    switch (sort) {
      case 'price-low':
        sortOptions = { price: 1 };
        break;
      case 'price-high':
        sortOptions = { price: -1 };
        break;
      case 'newest':
        sortOptions = { createdAt: -1 };
        break;
      default:
        sortOptions = { createdAt: -1 };
    }
    
    const products = await Product.find(filter).sort(sortOptions);
    const categories = await Product.distinct('category');
    const materials = await Product.distinct('material');
    const sizes = await Product.distinct('size');
    
    res.render('products', {
      products,
      categories,
      materials,
      sizes,
      filters: { category, material, size, sort },
      user: req.user
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { message: 'Server Error', error });
  }
});

// @desc    Show product details
// @route   GET /products/:id
router.get('/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('createdBy');
    
    if (!product) {
      return res.status(404).render('error', { 
        message: 'Product not found',
        error: { status: 404 }
      });
    }
    
    // Get related products
    const relatedProducts = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
      inStock: true
    }).limit(4);
    
    res.render('product-detail', {
      product,
      relatedProducts,
      user: req.user
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { message: 'Server Error', error });
  }
});

// @desc    Search products
// @route   GET /search
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.redirect('/products');
    }
    
    const products = await Product.find({
      $and: [
        { inStock: true },
        {
          $or: [
            { name: { $regex: q, $options: 'i' } },
            { description: { $regex: q, $options: 'i' } },
            { category: { $regex: q, $options: 'i' } },
            { material: { $regex: q, $options: 'i' } },
            { size: { $regex: q, $options: 'i' } }
          ]
        }
      ]
    }).sort({ createdAt: -1 });
    
    res.render('search-results', {
      products,
      query: q,
      user: req.user
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { message: 'Server Error', error });
  }
});

module.exports = router;