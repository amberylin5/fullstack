const express = require('express');
const router = express.Router();
const { Product, Account, Review } = require('../models');
const bcrypt = require('bcrypt');
const yup = require('yup');
const { Op } = require('sequelize');
const multer = require('multer');
const path = require('path');

// Set up multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../../uploads'));
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });

// Add a new product with image upload
router.post('/products', upload.single('image'), async (req, res) => {
    const { title, description, destination, hotspots, lines, textBoxes } = req.body;
    if (!title || !description) {
        return res.status(400).json({ errors: 'Title and description are required.' });
    }
    let imagePath = req.file ? `/uploads/${req.file.filename}` : null;
    // Parse JSON fields if they are strings
    let hotspotsParsed = hotspots ? JSON.parse(hotspots) : [];
    let linesParsed = lines ? JSON.parse(lines) : [];
    let textBoxesParsed = textBoxes ? JSON.parse(textBoxes) : [];
    try {
        let result = await Product.create({
            title,
            description,
            destination,
            hotspots: hotspotsParsed,
            lines: linesParsed,
            textBoxes: textBoxesParsed,
            image: imagePath
        });
        res.json({ message: 'Product added', product: result });
    } catch (err) {
        res.status(400).json({ errors: err.errors || err.message });
    }
});

// Check if product title exists
router.get('/products/check-title', async (req, res) => {
    const { title } = req.query;
    try {
        const existing = await Product.findOne({ where: { title } });
        res.json({ exists: !!existing });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get product by id
router.get('/products/:id', async (req, res) => {
    let id = req.params.id;
    try {
        const product = await Product.findByPk(id);
        if (!product) {
            return res.status(404).json({ message: `Product with id ${id} not found.` });
        }
        res.json(product);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// Update product by id
router.put('/products/:id', async (req, res) => {
    let id = req.params.id;
    let data = req.body;
    try {
        let num = await Product.update(data, { where: { id: id } });
        if (num[0] === 1) {
            res.json({ message: 'Product updated successfully.' });
        } else {
            res.status(400).json({ message: `Cannot update product with id ${id}.` });
        }
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// Delete product by id
router.delete('/products/:id', async (req, res) => {
    let id = req.params.id;
    try {
        let num = await Product.destroy({ where: { id: id } });
        if (num === 1) {
            res.json({ message: 'Product was deleted successfully.' });
        } else {
            res.status(400).json({ message: `Cannot delete product with id ${id}.` });
        }
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// Register route
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password required' });
    const existing = await Account.findOne({ where: { email } });
    if (existing)
      return res.status(409).json({ message: 'Email already exists' });
    const hashed = await bcrypt.hash(password, 10);
    // Determine role based on email
    let role = email.endsWith('@ams.com') ? 'admin' : 'customer';
    await Account.create({ email, password: hashed, role });
    res.json({ message: 'Account created successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Login route
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await Account.findOne({ where: { email } });
    if (!user)
      return res.status(401).json({ message: 'Invalid credentials' });
    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(401).json({ message: 'Incorrect password' });
    res.json({ message: 'Login successful', role: user.role, email: user.email });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;