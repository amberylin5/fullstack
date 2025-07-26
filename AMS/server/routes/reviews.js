// GET /api/reviews/summary - GenAI-powered summary of all reviews
const fetch = require('node-fetch');
router.get('/summary', async (req, res) => {
  try {
    const reviews = await sequelize.models.Review.findAll();
    const reviewTexts = reviews.map(r => r.content || r.text).join('\n');
    if (!reviewTexts) return res.json({ summary: 'No reviews yet.' });

    // Try OpenAI API for a natural language summary
    const openaiApiKey = process.env.OPENAI_API_KEY;
    let summary = '';
    if (openaiApiKey) {
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${openaiApiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
              { role: 'system', content: 'Summarize the following customer reviews in 2 sentences, focusing on overall sentiment and key points, including both positive and negative aspects. If reviews mention parts, summarize their quality and any issues.' },
              { role: 'user', content: reviewTexts }
            ],
            max_tokens: 120
          })
        });
        const data = await response.json();
        summary = data.choices?.[0]?.message?.content || '';
      } catch (apiError) {
        console.error('OpenAI API error:', apiError);
      }
    }
    // Fallback summary if OpenAI fails or no key
    if (!summary) {
      const ratings = reviews.map(r => r.rating);
      const avg = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : 'N/A';
      const allText = reviews.map(r => r.content || r.text).join(' ');
      const words = allText.split(/\W+/).filter(w => w.length > 3);
      const freq = {};
      words.forEach(w => { freq[w] = (freq[w] || 0) + 1; });
      const topWords = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([w]) => w).join(', ');
      summary = `Average rating: ${avg}. Common review words: ${topWords}.`;
    }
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
