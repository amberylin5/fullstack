import { Box, Typography } from '@mui/material';
import '../../styles/PageLayout.css';

const ContactUs = () => {
  return (
    <Box>
      <div className="breadcrumb">
        <a href="/">Home</a> &nbsp;&gt;&nbsp; <span>Contact Us</span>
      </div>

      <Typography variant="h4" component="h1" className="page-title" sx={{ mb: 2 }}>
        Contact Us
      </Typography>
      <Typography variant="body1" className="body">
        Have questions or need help? Email us at support@ams.com or call 1800-AMS-CARE.
      </Typography>
    </Box>
  );
};

export default ContactUs;
