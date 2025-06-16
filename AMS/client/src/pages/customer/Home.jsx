import { Box, Typography } from '@mui/material';

const Home = () => {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>
        Welcome to AMS
      </Typography>
      <Typography variant="body1">
        Your trusted partner for quality automotive parts and accessories.
      </Typography>
    </Box>
  );
};

export default Home;