const express = require('express');
const router = express.Router();
const db = require('./models'); // Import Sequelize models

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

module.exports = router;
