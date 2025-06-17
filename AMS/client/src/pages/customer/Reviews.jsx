import { Box, Typography } from '@mui/material';

const Reviews = () => {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>
        Customer Reviews
      </Typography>
      <Typography variant="body1">
        Hear what our customers are saying about our products and service!
      </Typography>
    </Box>
  );
};

export default Reviews;
