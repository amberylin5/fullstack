// routes/auth.js
const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
const { Account } = require('../models');
const yup = require('yup');
const authMiddleware = require('../middleware/auth');
const db = require('../models'); // Assuming you have a models/index.js that exports your sequelize instance

// Validation schema
const loginSchema = yup.object().shape({
    email: yup.string().email().required(),
    password: yup.string().required()
});

const registerSchema = yup.object().shape({
    email: yup.string().email().required(),
    password: yup.string().min(6).required()
});

router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await Account.findByPk(req.session.userId, {
      attributes: ['id', 'email', 'firstName', 'role', 'createdAt']
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/profile', authMiddleware, async (req, res) => {
    // Handle profile updates
    try {
        const [updated] = await Account.update(req.body, {
            where: { id: req.session.userId },
            fields: ['firstName', 'email'] // Only allow these fields to be updated
        });
        res.json({ updated: !!updated });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Login route (matches your frontend's /api/login)
router.post('/login', async (req, res) => {
    try {
        await loginSchema.validate(req.body);

        const account = await Account.findOne({ where: { email: req.body.email } });
        if (!account) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(req.body.password, account.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Set session
        req.session.userId = account.id;

        res.json({
            message: 'Logged in successfully',
            email: account.email,
            role: account.role,
            firstName: account.firstName
        });

    } catch (error) {
        console.error(error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.errors[0] });
        }
        res.status(500).json({ message: 'Server error' });
    }
});

// Register route (matches your frontend's /api/register)
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Strict email validation
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ message: 'Valid email required' });
    }

    // Normalize and verify domain
    const normalizedEmail = email.trim().toLowerCase();
    const domain = normalizedEmail.split('@')[1];
    const isAdmin = domain === 'ams.com'; // More precise than endsWith()

    // Explicit role assignment (bypasses model defaultValue)
    const role = isAdmin ? 'admin' : 'customer';
    console.log(`Registering ${normalizedEmail} as ${role}`); // Debug log

    // Create user with EXPLICIT role
    const newUser = await db.Account.create({
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      role: role // Force the assigned role
    }, {
      fields: ['email', 'password', 'role'] // Explicit field list
    });

    // Verify the created record
    const createdUser = await db.Account.findByPk(newUser.id);
    console.log('Actual created role:', createdUser.role); // Debug log

    req.session.userId = newUser.id;
    res.status(201).json({
      message: 'Registration successful',
      user: {
        id: newUser.id,
        email: newUser.email,
        role: createdUser.role // Return actual DB value
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      message: 'Registration failed',
      error: error.message 
    });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.status(500).json({ message: 'Failed to logout' });
    }
    res.clearCookie('connect.sid'); // Or your session cookie name
    res.json({ message: 'Logged out successfully' });
  });
});

module.exports = router;