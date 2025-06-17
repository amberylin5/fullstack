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
      <Typography variant="body1" className="body">
        At AMS, we are passionate about providing top-notch automotive parts. With years of experience,
        we ensure quality, reliability, and customer satisfaction.
      </Typography>
    </Box>
  );
};
export default About;
