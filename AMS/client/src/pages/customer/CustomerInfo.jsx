import React, { useState } from 'react';
import { Box, Typography, Button, Divider, TextField } from '@mui/material';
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
    email: ''
  });

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async () => {
    try {
      await axios.post('http://localhost:3001/orders', formData);
      await axios.delete(`http://localhost:3001/api/cart/${userEmail}`);
      navigate('/qrcode');
    } catch (err) {
      console.error('Error submitting customer info or clearing cart:', err);
    }
  };

  return (
    <Box>
      <Box sx={{ backgroundColor: '#f0f0f0', borderRadius: 2, p: 2, mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
          Customer Information
        </Typography>

        <Breadcrumb
          paths={[
            { label: 'Home', to: '/' },
            { label: 'Shopping Cart', to: '/cart' },
            { label: 'Customer Info' }
          ]}
          extraClass="breadcrumb-cart"
        />

        {/* Progress Bar */}
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Box sx={{ textAlign: 'center', mr: 4 }}>
              <Box sx={{
                width: 30, height: 30, borderRadius: '50%',
                backgroundColor: '#ccc', color: 'white',
                display: 'flex', justifyContent: 'center', alignItems: 'center',
                mb: 1
              }}>1</Box>
              <Typography variant="body2">Cart</Typography>
            </Box>

            <Divider sx={{ flexGrow: 1, borderBottomWidth: 2, borderColor: '#ccc' }} />

            <Box sx={{ textAlign: 'center', mx: 4 }}>
              <Box sx={{
                width: 30, height: 30, borderRadius: '50%',
                backgroundColor: 'red', color: 'white',
                display: 'flex', justifyContent: 'center', alignItems: 'center',
                mb: 1
              }}>2</Box>
              <Typography variant="body2">Customer Info</Typography>
            </Box>

            <Divider sx={{ flexGrow: 1, borderBottomWidth: 2, borderColor: '#ccc' }} />

            <Box sx={{ textAlign: 'center', ml: 4 }}>
              <Box sx={{
                width: 30, height: 30, borderRadius: '50%',
                backgroundColor: '#ccc', color: 'white',
                display: 'flex', justifyContent: 'center', alignItems: 'center',
                mb: 1
              }}>3</Box>
              <Typography variant="body2">Qr Code</Typography>
            </Box>
          </Box>
      </Box>

      {/* Form */}
      <Box sx={{ mt: 4 }}>
        <TextField
          fullWidth
          label="First Name"
          name="firstName"
          value={formData.firstName}
          onChange={handleChange}
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth
          label="Last Name"
          name="lastName"
          value={formData.lastName}
          onChange={handleChange}
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth
          label="Contact Number"
          name="contactNumber"
          value={formData.contactNumber}
          onChange={handleChange}
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          sx={{ mb: 2 }}
        />
      </Box>

      {/* Next Button */}
      <Box sx={{ textAlign: 'right', mt: 4 }}>
        <Button
          variant="contained"
          sx={{ backgroundColor: 'red' }}
          onClick={handleSubmit}
        >
          Next
        </Button>
      </Box>
    </Box>
  );
};

export default CustomerInfo;
