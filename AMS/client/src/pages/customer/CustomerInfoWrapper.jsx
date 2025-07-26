import React, { useState, useEffect } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import CustomerInfo from './CustomerInfo';
import { Box, Typography } from '@mui/material'; // Added missing imports

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);

const CustomerInfoWrapper = () => {
  const [stripeLoaded, setStripeLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;
    
    const loadStripeInstance = async () => {
      try {
        const stripe = await stripePromise;
        if (isMounted) {
          console.log('Stripe successfully loaded');
          setStripeLoaded(true);
        }
      } catch (error) {
        console.error('Failed to load Stripe:', error);
      }
    };

    loadStripeInstance();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!stripeLoaded) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <Typography>Loading payment gateway...</Typography>
      </Box>
    );
  }

  return (
    <Elements stripe={stripePromise}>
      <CustomerInfo />
    </Elements>
  );
};

export default CustomerInfoWrapper;