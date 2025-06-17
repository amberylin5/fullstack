import { Box, Typography } from '@mui/material';

const Profile = () => {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>
        Your Profile
      </Typography>
      <Typography variant="body1">
        Welcome to your profile dashboard.
      </Typography>
    </Box>
  );
};

export default Profile;
