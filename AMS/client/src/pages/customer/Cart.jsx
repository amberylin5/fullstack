import React from 'react';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Box, Typography, Button, TextField, Divider } from '@mui/material';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

import '../../styles/PageLayout.css';
import Breadcrumb from '../../components/Breadcrumb';

const API_BASE = 'http://localhost:3001';

const Cart = () => {
  const navigate = useNavigate();
  const userEmail = localStorage.getItem('userEmail');
  const [cartItems, setCartItems] = useState([]);


  useEffect(() => {
    const fetchCartItems = async () => {
      try {
        if (!userEmail) return;
        const response = await axios.get(`${API_BASE}/api/cart/${userEmail}`);
        console.log('Cart response:', response.data);
        setCartItems(response.data);
      } catch (err) {
        console.error("Failed to fetch cart:", err);
      }
    };

    fetchCartItems();
  }, [userEmail]);

  return (
    <Box >
      <Box sx={{ backgroundColor: '#f0f0f0', borderRadius: 2, p: 2, mb: 4 }}>
        
        {/* Title */}
        <Typography variant="h5" sx={{ fontWeight: 'bold'}}>
          Your Shopping Cart
        </Typography>

        {/* Breadcrumb */}
        <Breadcrumb
          paths={[
            { label: 'Home', to: '/' },
            { label: 'Shopping Cart' }
          ]}
          extraClass="breadcrumb-cart"
        />
        
        {/* Progress Bar */}
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            {/* Step 1 */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 100 }}>
              <Box sx={{
                width: 30, height: 30, borderRadius: '50%',
                backgroundColor: 'red', color: 'white',
                display: 'flex', justifyContent: 'center', alignItems: 'center',
                mb: 1
              }}>1</Box>
              <Typography variant="body2">Cart</Typography>
            </Box>

            <Box sx={{ flexGrow: 1, height: 2, backgroundColor: '#ccc' }} />

            {/* Step 2 */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 100 }}>
              <Box sx={{
                width: 30, height: 30, borderRadius: '50%',
                backgroundColor: '#ccc', color: 'white',
                display: 'flex', justifyContent: 'center', alignItems: 'center',
                mb: 1
              }}>2</Box>
              <Typography variant="body2">Customer Info</Typography>
            </Box>

            <Box sx={{ flexGrow: 1, height: 2, backgroundColor: '#ccc' }} />

            {/* Step 3 */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 100 }}>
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

      {/* Cart Box */}
      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
        <Box sx={{ width: '80%', maxWidth: 1500, borderRadius: 2, boxShadow: 3, overflow: 'hidden' }}>
          <Box sx={{ backgroundColor: '#ccc', p: 1, display: 'flex' }}>
            <Typography sx={{ flex: 3, fontWeight: 'bold' }}>Product</Typography>
            <Typography sx={{ flex: 1, fontWeight: 'bold' }}>Price</Typography>
            <Typography sx={{ flex: 1, fontWeight: 'bold' }}>Quantity</Typography>
            <Typography sx={{ flex: 1, fontWeight: 'bold' }}>Total</Typography>
          </Box>

          {cartItems.length === 0 ? (
            <Box sx={{ textAlign: 'center', p: 4 }}>
              <img src="/empty-cart.png" alt="Empty Cart" style={{ width: 100, marginBottom: 10 }} />
              <Typography variant="body1" sx={{ color: '#888' }}>
                Cart is empty
              </Typography>
            </Box>
          ) : (
            cartItems.map((item, index) => (
              <Box key={index} sx={{ display: 'flex', p: 2, alignItems: 'center', borderBottom: '1px solid #ddd' }}>
                <Typography sx={{ flex: 3 }}>{item.part?.title || 'Part Name'}</Typography>
                <Typography sx={{ flex: 1 }}>${item.part?.price?.toFixed(2) || '0.00'}</Typography>
                
                <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={async () => {
                      if (item.quantity > 1) {
                        const updatedItem = { ...item, quantity: item.quantity - 1 };
                        await axios.put(`${API_BASE}/api/cart`, {
                          email: item.email,
                          partId: item.partId,
                          quantity: updatedItem.quantity
                        });
                        setCartItems(prev =>
                          prev.map(ci =>
                            ci.partId === item.partId && ci.email === item.email
                              ? { ...ci, quantity: updatedItem.quantity }
                              : ci
                          )
                        );
                      }
                    }}
                  >−</Button>

                  <Typography>{item.quantity}</Typography>

                  <Button
                    variant="outlined"
                    size="small"
                    onClick={async () => {
                      const updatedItem = { ...item, quantity: item.quantity + 1 };
                      await axios.put(`${API_BASE}/api/cart`, {
                        email: item.email,
                        partId: item.partId,
                        quantity: updatedItem.quantity
                      });
                      setCartItems(prev =>
                        prev.map(ci =>
                          ci.partId === item.partId && ci.email === item.email
                            ? { ...ci, quantity: updatedItem.quantity }
                            : ci
                        )
                      );
                    }}
                  >+</Button>
                </Box>

                <Typography sx={{ flex: 1 }}>
                  ${(item.part?.price * item.quantity).toFixed(2)}
                </Typography>
              </Box>
            ))
          )}

          <Divider />

          {/* Coupon Code */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
            <Box sx={{ display: 'flex', gap: 1, width: '40%' }}>
              <TextField
                variant="outlined"
                size="small"
                fullWidth
                placeholder="Coupon code"
                sx={{ backgroundColor: '#f8f8f8', borderRadius: 1 }}
              />
              <Button variant="contained" sx={{ backgroundColor: 'red' }}>
                APPLY
              </Button>
            </Box>
            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
              Subtotal: ${cartItems.reduce((total, item) => total + item.quantity * item.part?.price, 0).toFixed(2)}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Bottom Buttons */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/ourproducts" style={{ textDecoration: 'none' }}>
          <Typography sx={{ fontWeight: 'bold', color: 'black', cursor: 'pointer' }}>
            Continue Shopping &gt;
          </Typography>
        </Link>

        <Box>
          {!userEmail && (
            <Button
              variant="text"
              sx={{ mr: 2, color: 'blue', textTransform: 'none' }}
              onClick={() => navigate('/login')}
            >
              Login to checkout
            </Button>
          )}

          <Button
            variant="contained"
            sx={{
              backgroundColor: userEmail && cartItems.length > 0 ? 'red' : '#999',
              textTransform: 'none'
            }}
            disabled={!userEmail || cartItems.length === 0}
            onClick={() => {
              if (userEmail && cartItems.length > 0) {
                navigate('/customerinfo');
              }
            }}
          >
            CHECKOUT
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default Cart;
