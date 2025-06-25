const express = require('express');
const router = express.Router();
const { Data, Account } = require('../models'); // include Account model
const bcrypt = require('bcrypt');
const yup = require('yup');
const { Op } = require('sequelize');


router.post("/", async (req, res) => {
    console.log("Received body:", req.body);
    // ...existing code...
    try {
        // ...existing code...
        let result = await Data.create(dataItem);
        console.log("Created:", result);
        res.json(result);
    }
    catch (err) {
        console.error("Error in POST /api/data:", err);
        res.status(400).json({ errors: err.errors || err.message });
    }
});

router.get("/:id", async (req, res) => {
    let id = req.params.id;

    if(isNAN (id)) {
        return res.status(400).json({Message: "Invalid ID format." });
    }
    
    console.log("Requested ID:", id); // Add this line

    try {
        const dataItem = await Data.findByPk(id);

        if (!dataItem) {
            return res.status(404).json({ message: `Data with id ${id} not found.` });
        }
        res.json(dataItem);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

router.put("/:id", async (req, res) => {
        let id = req.params.id;
        let data = req.body;
        let num = await Data.update(data, {
            where: { id: id }
        });
        if (num == 1) {
            res.json({
                message: "Data updated successfully."
            });
        }
        else {
            res.status(400).json({
                message: `Cannot update data with id ${id}.`
            });
        }
    });

    router.delete("/:id", async (req, res) => {
        let id = req.params.id;
        let num = await Data.destroy({
            where: { id: id }
        })
        if (num == 1) {
            res.json({
                message: "Data was deleted successfully."
            });
        }
        else {
            res.status(400).json({
                message: `Cannot delete data with id ${id}.`
            });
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
    await Account.create({ email, password: hashed });

    res.json({ message: 'Account created successfully' });
  } catch (err) {
    console.error('Register error:', err);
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
    // Successful login
    res.json({ message: 'Login successful', role: user.role });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});


    module.exports = router;