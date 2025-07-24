import React from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import CustomerInfo from './CustomerInfo';

const stripePromise = loadStripe('pk_test_51RoP0BR1xCj9XWmYy4f8zC1YzT2dqYTksbaI1CLYa85xWh9dEckyrXu4B8JzJ63BqRmAmz3syHwuAavJ9FpyVmUj005IERpBPl'); // Replace with your real key

const CustomerInfoWrapper = () => {
  return (
    <Elements stripe={stripePromise}>
      <CustomerInfo />
    </Elements>
  );
};

export default CustomerInfoWrapper;
