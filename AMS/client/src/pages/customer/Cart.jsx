import { Box, Typography } from '@mui/material';
import '../../styles/PageLayout.css';

const Cart = () => {
  return (
    <Box>
      <div className="breadcrumb">
        <a href="/">Home</a> &nbsp;&gt;&nbsp; <span>Cart</span>
      </div>

      <Typography variant="h4" component="h1" className="page-title" sx={{ mb: 2 }}>
        Your Cart
      </Typography>
      <Typography variant="body1" className="body">
        You haven’t added any items yet.
      </Typography>
    </Box>
  );
};

export default Cart;
