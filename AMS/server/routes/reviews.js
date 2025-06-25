const express = require('express');
const router = express.Router();

module.exports = (sequelize) => {
  const Review = sequelize.models.Review;

  // POST /api/reviews - Create a new review
  router.post('/', async (req, res) => {
    try {
      const { name, rating, text } = req.body;
      if (!name || !rating || !text) {
        return res.status(400).json({ error: 'All fields are required.' });
      }
      const review = await Review.create({ name, rating, text });
      res.status(201).json(review);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // (Optional) GET /api/reviews - List all reviews
  router.get('/', async (req, res) => {
    try {
      const reviews = await Review.findAll();
      res.json(reviews);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};
