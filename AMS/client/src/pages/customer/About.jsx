import { Box, Typography } from '@mui/material';

const About = () => {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>
        About Us
      </Typography>
      <Typography variant="body1">
        At AMS, we are passionate about providing top-notch automotive parts. With years of experience,
        we ensure quality, reliability, and customer satisfaction.
      </Typography>
    </Box>
  );
};

export default About;
