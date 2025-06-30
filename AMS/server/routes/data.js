const express = require('express');
const router = express.Router();
const { Product, Account, Review } = require('../models');
const bcrypt = require('bcrypt');
const yup = require('yup');
const { Op } = require('sequelize');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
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

// Safe JSON parse helper
function safeJsonParse(str, fallback = []) {
    try {
        if (typeof str === 'string' && str.trim() !== '') {
            return JSON.parse(str);
        }
    } catch (e) {
        console.error('Failed to parse JSON:', str, e);
    }
    return fallback;
}

// Add a new product with image upload
router.post('/products', upload.single('image'), async (req, res) => {
    let { title, description, destination, hotspots, lines, textBoxes, price } = req.body;
    // Debug log for all received values
    console.log('Received product POST:', { title, description, destination, hotspots, lines, textBoxes, price });
    // Normalize price and other number fields
    if (price === '' || price === 'null' || price === null || typeof price === 'undefined') price = null;
    //if (!title || !description) {
     //   return res.status(400).json({ errors: 'Title and description are required.' });
    //}
    // Require title
    if (!title || title.trim() === '') {
        return res.status(400).json({ errors: 'Title is required.' });
    }
    // Require price
    if (price === null || price === '' || isNaN(Number(price))) {
        return res.status(400).json({ errors: 'Price is required and must be a valid number.' });
    }
    let imagePath = req.file ? `/uploads/${req.file.filename}` : null;
    // Parse JSON fields if they are strings and not empty
    // Add more debug logs for each risky operation
    console.log('About to parse hotspots:', hotspots);
    let hotspotsParsed = safeJsonParse(hotspots, []);
    console.log('Parsed hotspots:', hotspotsParsed);

    console.log('About to parse lines:', lines);
    let linesParsed = safeJsonParse(lines, []);
    console.log('Parsed lines:', linesParsed);

    console.log('About to parse textBoxes:', textBoxes);
    let textBoxesParsed = safeJsonParse(textBoxes, []);
    console.log('Parsed textBoxes:', textBoxesParsed);
    try {
        let result = await Product.create({
            title,
            description,
            destination,
            hotspots: hotspotsParsed,
            lines: linesParsed,
            textBoxes: textBoxesParsed,
            image: imagePath,
            price // use normalized price
        });
        res.json({ message: 'Product added', product: result });
    } catch (err) {
        console.error('Product creation error:', err); // Add detailed logging
        if (err.errors) {
            // Sequelize validation errors
            res.status(400).json({ errors: err.errors.map(e => e.message) });
        } else {
            res.status(500).json({ errors: err.message });
        }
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

// POST /api/account/forgot-password
router.post('/account/forgot-password', async (req, res) => {
  const { email } = req.body;
  const user = await db.Account.findOne({ where: { email } });

  if (!user) {
    return res.status(200).json({ message: 'If the email exists, a reset link will be sent.' });
  }

  const token = uuidv4();
  const expiry = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

  user.resetToken = token;
  user.resetTokenExpiry = expiry;
  await user.save();

  const resetLink = `http://localhost:3000/account/reset-password/${token}`;
  
  console.log(`📩 Simulated email sent to ${email}: ${resetLink}`);

  res.json({ message: 'If the email exists, a reset link will be sent.' });
});

// POST /api/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ message: 'Token and password are required.' });
    }

    // Find the account with this reset token
    const account = await Account.findOne({
      where: {
        resetToken: token,
        resetTokenExpiry: {
          [require('sequelize').Op.gt]: new Date(), // not expired
        },
      },
    });

    if (!account) {
      return res.status(400).json({ message: 'Invalid or expired token.' });
    }

    // Hash new password and update
    const hashedPassword = await bcrypt.hash(password, 10);

    account.password = hashedPassword;
    account.resetToken = null;
    account.resetTokenExpiry = null;
    await account.save();

    res.json({ message: 'Password has been reset successfully.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
});

module.exports = router;