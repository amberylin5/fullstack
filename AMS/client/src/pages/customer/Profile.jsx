import { Box, Typography } from '@mui/material';

const Profile = () => {
  return (
    <Box>
      <div className="breadcrumb">
        <a href="/">Home</a> &nbsp;&gt;&nbsp; <span>Profile</span>
      </div>

      <Typography variant="h4" component="h1" className="page-title" sx={{ mb: 2 }}>
        Your Profile
      </Typography>
      <Typography variant="body1" className="body">
        Welcome to your profile dashboard.
      </Typography>
    </Box>
  );
};

export default Profile;
