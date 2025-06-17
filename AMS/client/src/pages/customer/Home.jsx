import { Box, Typography } from '@mui/material';
import '../../styles/PageLayout.css';

const Home = () => {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" component="h1" className="page-title" sx={{ mb: 2 }}>
        Welcome to AMS
      </Typography>
      <Typography variant="body1" className="body">
        Your trusted partner for quality automotive parts and accessories.
      </Typography>
    </Box>
  );
};

export default Home;