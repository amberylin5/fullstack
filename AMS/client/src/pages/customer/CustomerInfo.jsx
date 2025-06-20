import React from 'react';
import { Box, Typography, Button, Divider } from '@mui/material';
import { useNavigate } from 'react-router-dom';

import '../../styles/PageLayout.css';
import Breadcrumb from '../../components/Breadcrumb';

const CustomerInfo = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h5" sx={{ fontWeight: 'bold'}}>
        Customer Information
      </Typography>

      <Breadcrumb
        paths={[
          { label: 'Home', to: '/' },
          { label: 'Shopping Cart', to: '/cart' },
          { label: 'Customer Info'}
        ]}
        extraClass="breadcrumb-cart"
      />

      {/* Progress Bar */}
      <Box sx={{ backgroundColor: '#f0f0f0', borderRadius: 2, p: 2, mb: 4 }}>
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

      {/* Content placeholder */}
      <Box sx={{ textAlign: 'center', color: '#888', p: 4 }}>
        <Typography variant="body1">Customer Info form will be here.</Typography>
      </Box>

      {/* Next Button */}
      <Box sx={{ textAlign: 'right', mt: 4 }}>
        <Button
          variant="contained"
          sx={{ backgroundColor: 'red' }}
          onClick={() => navigate('/qrcode')}
        >
          Next
        </Button>
      </Box>
    </Box>
  );
};

export default CustomerInfo;
