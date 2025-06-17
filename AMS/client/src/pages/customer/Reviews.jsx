import { Box, Typography } from '@mui/material';
import '../../styles/PageLayout.css';

const Reviews = () => {
  return (
    <Box>
      <div className="breadcrumb">
        <a href="/">Home</a> &nbsp;&gt;&nbsp; <span>Reviews</span>
      </div>

      <Typography variant="h4" component="h1" className="page-title" sx={{ mb: 2 }}>
        Customer Reviews
      </Typography>
      <Typography variant="body1" className="body">
        Hear what our customers are saying about our products and service!
      </Typography>
    </Box>
  );
};

export default Reviews;
