import React from 'react';
import { Box, Typography, Button, TextField, Divider } from '@mui/material';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

import '../../styles/PageLayout.css';
import Breadcrumb from '../../components/Breadcrumb';

const Cart = () => {
  const navigate = useNavigate();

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

          <Box sx={{ textAlign: 'center', p: 4 }}>
            <img src="/empty-cart.png" alt="Empty Cart" style={{ width: 100, marginBottom: 10 }} />
            <Typography variant="body1" sx={{ color: '#888' }}>
              Cart is empty
            </Typography>
          </Box>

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
              Subtotal: $0.00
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
          ......
        </Link>
        <Box>
          <Button variant="text" sx={{ mr: 2, color: 'blue', textTransform: 'none' }}>
            Login to checkout
          </Button>
          <Button variant="contained" disabled sx={{ backgroundColor: '#999', textTransform: 'none' }}>
            CHECKOUT
          </Button>
        </Box>
      </Box>

      {/* Next Button */}
      <Box sx={{ textAlign: 'right', mt: 4 }}>
        <Button
          variant="contained"
          sx={{ backgroundColor: 'red' }}
          onClick={() => navigate('/customerinfo')}
        >
          Next
        </Button>
      </Box>
    </Box>
  );
};

export default Cart;
