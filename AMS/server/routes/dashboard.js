// routes/dashboardRoutes.js
const express = require('express');
const router = express.Router();
const db = require('../models'); // Sequelize or your DB connection

router.get('/top-customers', async (req, res) => {
  try {
    const [rows] = await db.sequelize.query(`
      SELECT customer_name AS name, COUNT(*) AS totalOrders
      FROM orders
      GROUP BY customer_name
      ORDER BY totalOrders DESC
      LIMIT 5;
    `);
    res.json(rows);
  } catch (err) {
    console.error('❌ Query Error:', err.message);
    res.status(500).json({ error: err.message });
  }
});




router.get('/top-categories', async (req, res) => {
  try {
    const [rows] = await db.sequelize.query(`
      SELECT part_category AS category, COUNT(*) AS enquiries
      FROM enquiries
      WHERE part_category IS NOT NULL
      GROUP BY part_category
      ORDER BY enquiries DESC
      LIMIT 3;
    `);
    res.json(rows);
  } catch (err) {
    console.error('❌ SQL Error (top-categories):', err.message);
    res.status(500).json({ error: err.message });
  }
});


router.get('/top-models', async (req, res) => {
  try {
    const [rows] = await db.sequelize.query(`
      SELECT bike_model AS model, COUNT(*) AS enquiries
      FROM enquiries
      WHERE bike_model IS NOT NULL
      GROUP BY bike_model
      ORDER BY enquiries DESC
      LIMIT 3;
    `);
    res.json(rows);
  } catch (err) {
    console.error('❌ SQL Error (top-models):', err.message);
    res.status(500).json({ error: err.message });
  }
});


router.get('/top-parts', async (req, res) => {
  try {
    const [rows] = await db.sequelize.query(`
      SELECT part_name, SUM(quantity) AS totalSold
      FROM order_items
      WHERE part_name IS NOT NULL
      GROUP BY part_name
      ORDER BY totalSold DESC
      LIMIT 10;
    `);
    res.json(rows);
  } catch (err) {
    console.error('❌ SQL Error (top-parts):', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;


