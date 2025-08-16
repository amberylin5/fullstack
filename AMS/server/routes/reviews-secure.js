const express = require('express');
const router = express.Router();

module.exports = (sequelize) => {
  const Review = sequelize.models.Review;

  // POST /api/reviews - Create a new review (with optional name fields)
  router.post('/', async (req, res) => {
    console.log('Review POST body:', req.body); // Debug log
    try {
      const { rating, content, email, firstName } = req.body;
      if (!rating || !content || !email) {
        return res.status(400).json({ error: 'All fields are required.' });
      }
      // Optionally update account name if provided
      if (firstName) {
        const Account = sequelize.models.Account;
        const account = await Account.findOne({ where: { email } });
        if (account) {
          account.firstName = firstName;
          await account.save();
        }
      }
      const review = await Review.create({ rating, content, email });
      res.status(201).json(review);
    } catch (error) {
      console.error('Error creating review:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // DELETE /api/reviews/:id - Only allow if email matches or admin
  router.delete('/:id', async (req, res) => {
    try {
      const { email, role } = req.body;
      const review = await Review.findByPk(req.params.id);
      if (!review) return res.status(404).json({ error: 'Review not found' });
      if (role !== 'admin' && review.email !== email) return res.status(403).json({ error: 'Not authorized' });
      await review.destroy();
      res.json({ message: 'Review deleted' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // PUT /api/reviews/:id - Edit review (content/rating) or toggle visibility
  router.put('/:id', async (req, res) => {
    try {
      const { isVisible, rating, content, role, email } = req.body;
      const review = await Review.findByPk(req.params.id);
      if (!review) return res.status(404).json({ error: 'Review not found' });
      // Only admin can change visibility
      if (typeof isVisible !== 'undefined') {
        if (role !== 'admin') {
          return res.status(403).json({ error: 'Only admin can change visibility.' });
        }
        review.isVisible = isVisible;
        await review.save();
        return res.json({ message: `Review visibility updated to ${isVisible ? 'visible' : 'hidden'}.` });
      }
      // Allow user or admin to edit their own review
      if (role === 'admin' || review.email === email) {
        if (typeof rating !== 'undefined') review.rating = rating;
        if (typeof content !== 'undefined') review.content = content;
        await review.save();
        return res.json({ message: 'Review updated successfully.' });
      } else {
        return res.status(403).json({ error: 'Not authorized to edit this review.' });
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // GET /api/reviews - List reviews (only visible for customers, all for admins)
  router.get('/', async (req, res) => {
    try {
      const { role, email } = req.query;
      let where = {};
      // Only admins see all reviews; customers see only visible
      if (role !== 'admin') {
        where.isVisible = true;
      }
      const reviews = await Review.findAll({
        where,
        include: [{ association: 'account', attributes: ['firstName', 'email'] }]
      });
      res.json(reviews);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};
