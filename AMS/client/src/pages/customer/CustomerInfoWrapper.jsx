import React, { useState, useEffect } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import CustomerInfo from './CustomerInfo';
import { Box, Typography } from '@mui/material';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);

const CustomerInfoWrapper = () => {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    stripePromise.then((stripe) => {
      if (isMounted && stripe) {
        console.log('✅ Stripe loaded');
        setIsReady(true);
      }
    }).catch((err) => {
      console.error('❌ Stripe load failed:', err);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  if (!isReady) {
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