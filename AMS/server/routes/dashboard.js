const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const db = require('../models');

// Initialize the Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// 🔹 Top Customers
router.get('/top-customers', async (req, res) => {
  try {
    const [rows] = await db.sequelize.query(`
      SELECT CONCAT(firstName, ' ', lastName) AS name, COUNT(*) AS totalOrders
      FROM Orders
      GROUP BY firstName, lastName
      ORDER BY totalOrders DESC
      LIMIT 5;
    `);
    res.json(rows);
  } catch (err) {
    console.error('❌ Top Customers Error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// 🔹 Top Bike Part Categories Enquired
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
    console.error('❌ Top Categories Error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// 🔹 Top Bike Models Enquired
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
    console.error('❌ Top Models Error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// 🔹 Top 10 Parts Required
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
    console.error('❌ Top Parts Error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// 🔹 AI Insights and Predictions
router.get('/insights/summary', async (req, res) => {
  try {
    // 1. Use hardcoded dashboard data
    const customers = [
      { name: 'John Doe', totalOrders: 12 },
      { name: 'Jane Brown', totalOrders: 10 },
      { name: 'Mike Johnson', totalOrders: 8 },
      { name: 'Sarah Wilson', totalOrders: 7 },
      { name: 'Tom Davis', totalOrders: 6 }
    ];

    const categories = [
      { category: 'Brakes', enquiries: 15 },
      { category: 'Chains', enquiries: 12 },
      { category: 'Tires', enquiries: 8 }
    ];

    const models = [
      { model: 'Mountain Pro', enquiries: 25 },
      { model: 'City Cruiser', enquiries: 18 },
      { model: 'Speed Demon', enquiries: 12 }
    ];

    const parts = [
      { part_name: 'Brake Pads', totalSold: 10 },
      { part_name: 'Chain Links', totalSold: 9 },
      { part_name: 'Tire Tubes', totalSold: 8 },
      { part_name: 'Gear Cables', totalSold: 7 },
      { part_name: 'Handlebar Grips', totalSold: 6 },
      { part_name: 'Pedals', totalSold: 5 },
      { part_name: 'Seat Posts', totalSold: 4 },
      { part_name: 'Wheel Spokes', totalSold: 3 },
      { part_name: 'Derailleur', totalSold: 2 },
      { part_name: 'Cranks', totalSold: 1 }
    ];

    // 2. Build Gemini Prompt
    const prompt = `
You are an AI assistant for a dashboard showing bike business data.

Here is the data:
Top Customers: ${JSON.stringify(customers)}
Top Part Categories: ${JSON.stringify(categories)}
Top Bike Models: ${JSON.stringify(models)}
Top 10 Required Parts: ${JSON.stringify(parts)}

Your task:
1. Summarize each section (short admin-friendly insights).
2. Predict trends for the next 2 weeks based on current data.

Return ONLY this JSON format:
{
  "summary": {
    "customers": "...",
    "parts": "...",
    "models": "...",
    "required": "..."
  },
  "prediction": {
    "customers": "...",
    "parts": "...",
    "models": "...",
    "required": "..."
  }
}
`.trim();

    // 3. Gemini API call
    const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024 }
      })
    });

    const geminiData = await geminiRes.json();
    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return res.status(500).json({ error: 'No output from Gemini', raw: geminiData });
    }

    let parsed;
    try {
      const cleaned = rawText
        .replace(/^```json/, '')
        .replace(/^```/, '')
        .replace(/```$/, '')
        .trim();
      parsed = JSON.parse(cleaned);
    } catch (err) {
      console.error("❌ Gemini returned invalid JSON:", rawText);
      return res.status(500).json({ error: 'Invalid JSON format', raw: rawText });
    }

    if (!parsed?.summary?.customers || !parsed?.prediction?.customers) {
      return res.status(500).json({ error: 'Incomplete structure from Gemini', raw: parsed });
    }

    return res.json(parsed);
  } catch (err) {
    console.error("❌ Gemini fallback route error:", err.message);
    return res.status(500).json({ error: 'Gemini API failed', raw: err.message });
  }
});


module.exports = router;