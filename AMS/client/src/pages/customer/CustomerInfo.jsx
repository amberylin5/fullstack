import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Divider, TextField, Paper, Alert, Checkbox, FormControlLabel,
  Table, TableBody, TableRow, TableCell
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../../styles/PageLayout.css';
import Breadcrumb from '../../components/Breadcrumb';

const API_BASE = 'http://localhost:3001';

const CustomerInfo = () => {
  const navigate = useNavigate();
  const userEmail = localStorage.getItem("userEmail");

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    contactNumber: '',
    email: userEmail || '',
    zipCode: ''
  });

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  // Check if cart has RFQ items (items with null/undefined/0 price)
  const rfqItems = cartItems.filter(item => 
    item.part?.price === null || 
    item.part?.price === undefined || 
    item.part?.price === 0
  );
  const hasRFQItems = rfqItems.length > 0;

  useEffect(() => {
    const fetchCartItems = async () => {
      if (!userEmail) return;
      try {
        const response = await axios.get(`${API_BASE}/api/cart/${userEmail}`, {
          params: { includeParts: true }
        });
        setCartItems(response.data);
      } catch (err) {
        console.error("Failed to fetch cart:", err);
      }
    };

    fetchCartItems();
    
    const savedZip = localStorage.getItem('userZipCode');
    if (savedZip) {
      setFormData(prev => ({ ...prev, zipCode: savedZip }));
    }
    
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
      const authEmail = localStorage.getItem("userEmail");
      if (!authEmail) throw new Error("User not authenticated");

      if (!formData.firstName || !formData.lastName || !formData.contactNumber || !formData.zipCode) {
        throw new Error("Please fill all required fields");
      }

      if (hasRFQItems && !confirmed) {
        throw new Error("Please confirm the RFQ items before proceeding");
      }

      const orderData = {
        customerInfo: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          contactNumber: formData.contactNumber,
          zipCode: formData.zipCode,
          email: authEmail
        },
        cartItems: cartItems,
        isRFQ: hasRFQItems
      };

      const response = await axios.post(`${API_BASE}/api/orders`, orderData);

      await axios.delete(`${API_BASE}/api/cart/${authEmail}`);

      localStorage.setItem('userZipCode', formData.zipCode);
      navigate(`/qrcode/${response.data.orderGroupId}`);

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

      {/* RFQ Items Section */}
      {hasRFQItems && (
        <Paper elevation={2} sx={{ maxWidth: 900, mx: 'auto', mt: 3, p: 3, mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
            Items Requiring Quotation
          </Typography>
          <Alert severity="info" sx={{ mb: 2 }}>
            These items require price quotation. Our sales team will contact you with pricing.
          </Alert>
          
          <Table>
            <TableBody>
              {rfqItems.map((item, index) => (
                <TableRow key={index}>
                  <TableCell sx={{ borderBottom: 'none' }}>
                    <Typography>{item.part?.partName || 'Part Name'}</Typography>
                  </TableCell>
                  <TableCell sx={{ borderBottom: 'none' }}>
                    <Typography>Qty: {item.quantity}</Typography>
                  </TableCell>
                  <TableCell sx={{ borderBottom: 'none', textAlign: 'right' }}>
                    <Typography>Price: ~</Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <FormControlLabel
            control={
              <Checkbox
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                color="primary"
              />
            }
            label="I understand these items require price quotation and I'll be contacted by email"
            sx={{ mt: 2 }}
          />
        </Paper>
      )}

      {/* Customer information form */}
      <Paper sx={{ maxWidth: 900, mx: 'auto', mt: 2, p: 3 }} elevation={2}>
        <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>Customer Information</Typography>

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
            disabled={loading || (hasRFQItems && !confirmed)}
          >
            {loading ? 'Processing...' : hasRFQItems ? 'Submit RFQ Request' : 'Place Order'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default CustomerInfo;