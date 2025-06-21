import { Box, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import '../../styles/PageLayout.css';
import Breadcrumb from '../../components/Breadcrumb';

const Profile = () => {
  const navigate = useNavigate();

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

      {/* Button to navigate to Admin */}
      <Button 
        variant="contained" 
        color="primary" 
        onClick={() => navigate('/admin/home')}
      >
        Go to Admin Page
      </Button>
    </Box>
  );
};

export default Profile;
