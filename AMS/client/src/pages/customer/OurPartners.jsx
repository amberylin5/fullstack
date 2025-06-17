import { Box, Typography } from '@mui/material';
import '../../styles/PageLayout.css';

const OurPartners = () => {
  return (
    <Box>
      <div className="breadcrumb">
        <a href="/">Home</a> &nbsp;&gt;&nbsp; <span>Our Partners</span>
      </div>

      <Typography variant="h4" component="h1" className="page-title" sx={{ mb: 2 }}>
        Our Partners
      </Typography>
      <Typography variant="body1" className="body">
        We collaborate with trusted automotive brands and distributors to bring you the best quality parts.
      </Typography>
    </Box>
  );
};

export default OurPartners;
