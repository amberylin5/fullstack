import { Box, Typography } from '@mui/material';
import '../../styles/PageLayout.css';

const About = () => {
  return (
    <Box>
      {/* Breadcrumb navigation */}
      <div className="breadcrumb">
        <a href="/">Home</a> &nbsp;&gt;&nbsp; <span>About Us</span>
      </div>

      <Typography variant="h4" component="h1" className="page-title"sx={{ mb: 2 }}>
        About Us
      </Typography>

      {/* content */}
      <Typography variant="body1" className="body" >
        At Auto Machinery Singapore, we believe in keeping vehicles running at their best with reliable, high-performance parts. Our commitment to quality, affordability, and customer service has made us a trusted name in Singapore's automotive parts industry.
      </Typography>

    </Box>
  );
};
export default About;
