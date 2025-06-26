// backend/routes/websiteContent.js
const express = require('express');
const router = express.Router();
const { WebsiteContent } = require('../models');

// GET endpoint
router.get('/', async (req, res) => {
  try {
    const content = await WebsiteContent.findByPk(1); // Will always exist due to initializeDefaultContent()
    res.json(content);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT endpoint
router.put('/', async (req, res) => {
  try {
    const [updated] = await WebsiteContent.update(req.body, { where: { id: 1 } });
    res.json({ success: updated > 0 });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;