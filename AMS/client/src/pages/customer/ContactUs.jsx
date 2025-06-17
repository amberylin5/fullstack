import { Box, Typography } from '@mui/material';

const ContactUs = () => {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>
        Contact Us
      </Typography>
      <Typography variant="body1">
        Have questions or need help? Email us at support@ams.com or call 1800-AMS-CARE.
      </Typography>
    </Box>
  );
};

export default ContactUs;
