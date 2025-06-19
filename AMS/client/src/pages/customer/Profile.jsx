import { Box, Typography } from '@mui/material';

import '../../styles/PageLayout.css';
import Breadcrumb from '../../components/Breadcrumb';

const Profile = () => {
  return (
    <Box>
      {/* Breadcrumb navigation */}
      <Breadcrumb
        paths={[
          { label: 'Home', to: '/' },
          { label: 'Profile' }
        ]}
      />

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
