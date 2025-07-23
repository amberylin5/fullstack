// GET /api/reviews/summary - Summary of all reviews
router.get('/summary', async (req, res) => {
  try {
    const reviews = await sequelize.models.Review.findAll();
    if (!reviews.length) return res.json({ summary: 'No reviews yet.' });

    // Simple summary: average rating and most common words
    const ratings = reviews.map(r => r.rating);
    const avg = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : 'N/A';
    const allText = reviews.map(r => r.content || r.text).join(' ');
    const words = allText.split(/\W+/).filter(w => w.length > 3);
    const freq = {};
    words.forEach(w => { freq[w] = (freq[w] || 0) + 1; });
    const topWords = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([w]) => w).join(', ');
    const summary = `Average rating: ${avg}. Common review words: ${topWords}.`;
    res.json({ summary });
  } catch (error) {
    console.error('Error generating review summary:', error);
    res.status(500).json({ error: 'Failed to generate summary.' });
  }
});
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
