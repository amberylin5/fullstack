import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Divider, TextField, Paper
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../../styles/PageLayout.css';
import Breadcrumb from '../../components/Breadcrumb';

const CustomerInfo = () => {
  const navigate = useNavigate();
  const userEmail = localStorage.getItem("userEmail");

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    contactNumber: '',
    email: userEmail || '', // Pre-fill with logged-in user's email
    zipCode: ''
  });

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedZip = localStorage.getItem('userZipCode');
    if (savedZip) {
      setFormData(prev => ({ ...prev, zipCode: savedZip }));
    }
    
    // Pre-fill email if user is logged in
    if (userEmail && !formData.email) {
      setFormData(prev => ({ ...prev, email: userEmail }));
    }
  }, [userEmail]);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setMessage('');

    try {
      // Get the authenticated user's email from localStorage
      const authEmail = localStorage.getItem("userEmail");
      if (!authEmail) {
        throw new Error("User not authenticated");
      }

      // Validate form data
      if (!formData.firstName || !formData.lastName || !formData.contactNumber || !formData.zipCode) {
        throw new Error("Please fill all required fields");
      }

      // Get cart items
      const cartResponse = await axios.get(`http://localhost:3001/api/cart/${authEmail}`, {
        params: { includeParts: true }
      });

      if (cartResponse.data.length === 0) {
        throw new Error("Your cart is empty");
      }

      // Submit order - use authEmail instead of formData.email
      const orderData = {
        customerInfo: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          contactNumber: formData.contactNumber,
          zipCode: formData.zipCode,
          email: authEmail // Always use the authenticated email
        },
        cartItems: cartResponse.data
      };

      const response = await axios.post('http://localhost:3001/api/orders', orderData);

      // Clear cart
      await axios.delete(`http://localhost:3001/api/cart/${authEmail}`);

      // Save zip code and navigate
      localStorage.setItem('userZipCode', formData.zipCode);
      navigate('/qrcode', { state: { orderId: response.data.orderId } });

    } catch (err) {
      console.error('Order error:', err);
      setMessage(err.response?.data?.error || err.message || 'Order failed');
      setLoading(false);
    }
  };

  return (
    <Box>
      {/* Header with breadcrumb and stepper */}
      <Box sx={{ backgroundColor: '#f5f5f5', p: 2 }}>
        <Typography variant="h5" fontWeight="bold">Checkout</Typography>
        <Breadcrumb
          paths={[
            { label: 'Home', to: '/' },
            { label: 'Shopping Cart', to: '/cart' },
            { label: 'Customer Info' }
          ]}
          extraClass="breadcrumb-cart"
        />

        <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
          {/* Stepper indicators */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 100 }}>
            <Box sx={{ width: 30, height: 30, borderRadius: '50%', backgroundColor: '#ccc', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 1 }}>1</Box>
            <Typography variant="body2">Cart</Typography>
          </Box>
          <Box sx={{ flexGrow: 1, height: 2, backgroundColor: '#ccc' }} />

          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 100 }}>
            <Box sx={{ width: 30, height: 30, borderRadius: '50%', backgroundColor: 'red', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 1 }}>2</Box>
            <Typography variant="body2">Customer Info</Typography>
          </Box>
          <Box sx={{ flexGrow: 1, height: 2, backgroundColor: '#ccc' }} />

          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 100 }}>
            <Box sx={{ width: 30, height: 30, borderRadius: '50%', backgroundColor: '#ccc', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 1 }}>3</Box>
            <Typography variant="body2">Qr Code</Typography>
          </Box>
        </Box>
      </Box>

      {/* Customer information form */}
      <Paper sx={{ maxWidth: 900, mx: 'auto', mt: 4, p: 3 }} elevation={2}>
        <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>Delivery Information</Typography>

        <TextField 
          fullWidth 
          label="First Name" 
          name="firstName" 
          value={formData.firstName} 
          onChange={handleChange} 
          sx={{ mb: 2 }} 
          required
        />
        <TextField 
          fullWidth 
          label="Last Name" 
          name="lastName" 
          value={formData.lastName} 
          onChange={handleChange} 
          sx={{ mb: 2 }} 
          required
        />
        <TextField 
          fullWidth 
          label="Contact Number" 
          name="contactNumber" 
          value={formData.contactNumber} 
          onChange={handleChange} 
          sx={{ mb: 2 }} 
          required
        />
        <TextField 
          fullWidth 
          label="Email" 
          name="email" 
          value={formData.email} 
          onChange={handleChange} 
          sx={{ mb: 2 }} 
          required
          type="email"
        />
        <TextField 
          fullWidth 
          label="Postal Code" 
          name="zipCode" 
          value={formData.zipCode} 
          onChange={handleChange} 
          sx={{ mb: 3 }} 
          inputProps={{ maxLength: 6 }}
          required
        />

        {message && <Typography color="error" sx={{ mt: 2 }}>{message}</Typography>}

        <Box sx={{ textAlign: 'right', mt: 3 }}>
          <Button 
            variant="contained" 
            sx={{ backgroundColor: 'red' }} 
            onClick={handleSubmit} 
            disabled={loading}
          >
            {loading ? 'Processing...' : 'Place Order'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default CustomerInfo;