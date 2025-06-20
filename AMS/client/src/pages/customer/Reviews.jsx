import { Box, Typography } from '@mui/material';
import '../../styles/PageLayout.css';
import Breadcrumb from '../../components/Breadcrumb';

const Reviews = () => {
  return (
    <Box>
      {/* Breadcrumb navigation */}
      <Breadcrumb
        paths={[
          { label: 'Home', to: '/' },
          { label: 'Reviews' }
        ]}
      />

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
