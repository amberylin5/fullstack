import { Box, Typography } from '@mui/material';

const Cart = () => {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>
        Your Cart
      </Typography>
      <Typography variant="body1">
        You haven’t added any items yet.
      </Typography>
    </Box>
  );
};

export default Cart;
