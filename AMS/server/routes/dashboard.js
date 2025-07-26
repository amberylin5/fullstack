const express = require('express');
const router = express.Router();

// Uncomment this line if you're using Sequelize with MySQL
// const db = require('../models'); 

// ✅ Hardcoded mock data
const mockData = {
  topCustomers: [
    { name: "John Tan", totalOrders: 15 },
    { name: "Alicia Lim", totalOrders: 12 },
    { name: "David Lee", totalOrders: 10 },
    { name: "Sarah Ng", totalOrders: 9 },
    { name: "Alex Chua", totalOrders: 7 }
  ],
  topCategories: [
    { category: "Brakes", enquiries: 30 },
    { category: "Chains", enquiries: 25 },
    { category: "Pedals", enquiries: 20 }
  ],
  topModels: [
    { model: "SpeedX Pro", enquiries: 40 },
    { model: "Roadster Elite", enquiries: 35 },
    { model: "Urban Trekker", enquiries: 30 }
  ],
  topParts: [
    { part_name: "Brake Cable", totalSold: 50 },
    { part_name: "Gear Shifter", totalSold: 45 },
    { part_name: "Saddle", totalSold: 42 },
    { part_name: "Pedal", totalSold: 40 },
    { part_name: "Chain", totalSold: 38 },
    { part_name: "Tire", totalSold: 35 },
    { part_name: "Crankset", totalSold: 33 },
    { part_name: "Derailleur", totalSold: 30 },
    { part_name: "Spokes", totalSold: 28 },
    { part_name: "Rim", totalSold: 25 }
  ]
};

// 🟢 Mock route — Top Customers
router.get('/top-customers', (req, res) => {
  res.json(mockData.topCustomers);
});

/*
router.get('/top-customers', async (req, res) => {
  try {
    const [rows] = await db.sequelize.query(`
      SELECT CONCAT(firstName, ' ', lastName) AS name, COUNT(*) AS totalOrders
      FROM Orders
      GROUP BY firstName, lastName
      ORDER BY totalOrders DESC
      LIMIT 5;
    `);
    console.log("✅ Query result:", rows);
    res.json(rows);
  } catch (err) {
    console.error('❌ Query Error:', err);
    res.status(500).json({ error: err.message });
  }
});
*/


// 🟢 Mock route — Top Categories
router.get('/top-categories', (req, res) => {
  res.json(mockData.topCategories);
});

/*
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
*/


// 🟢 Mock route — Top Models
router.get('/top-models', (req, res) => {
  res.json(mockData.topModels);
});

/*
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
*/


// 🟢 Mock route — Top Parts
router.get('/top-parts', (req, res) => {
  res.json(mockData.topParts);
});

/*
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
*/

module.exports = router;
