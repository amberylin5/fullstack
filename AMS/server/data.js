const express = require('express');
const router = express.Router();
const db = require('./models'); // Import Sequelize models
const bcrypt = require('bcrypt');

// POST /api/data
router.post("/", async (req, res) => {
    try {
        const data = await db.Data.create(req.body);
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/data
router.get("/", async (req, res) => {
    try {
        const dataList = await db.Data.findAll();
        res.json(dataList);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Register route
router.post('/register', async (req, res) => {
  const { email, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);

  const sql = 'INSERT INTO accounts (email, password) VALUES (?, ?)';
  db.query(sql, [email, hashed], (err) => {
    if (err) return res.status(500).json({ message: 'Email may already exist' });
    res.json({ message: 'Account created successfully' });
  });
});

// Login route
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const sql = 'SELECT * FROM accounts WHERE email = ?';
  db.query(sql, [email], async (err, results) => {
    if (err || results.length === 0) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, results[0].password);
    if (!match) return res.status(401).json({ message: 'Incorrect password' });

    res.json({ message: 'Login successful' });
  });
});


module.exports = router;
