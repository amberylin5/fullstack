const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

router.post('/charge', async (req, res) => {
  const { paymentMethodId, amount, name, email } = req.body;

  try {
    // 1. Create customer in Stripe
    const customer = await stripe.customers.create({
      name,
      email,
      payment_method: paymentMethodId,
    });

    // 2. Create and confirm payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount, // Amount in cents
      currency: 'sgd',
      customer: customer.id,
      payment_method: paymentMethodId,
      confirm: true,
    });

    res.json({ message: 'Payment successful' });
  } catch (err) {
    console.error('❌ Stripe payment error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
