import { Box, Typography, CircularProgress, Alert } from '@mui/material';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../../styles/PageLayout.css';
import Breadcrumb from '../../components/Breadcrumb';

const API_BASE = 'http://localhost:3001';

const About = () => {
  const [content, setContent] = useState({ aboutText: '', missionText: '' });
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAboutContent = async () => {
      try {
        const response = await axios.get(`${API_BASE}/api/website-content`);
        setContent(response.data);
      } catch (err) {
        console.error('API Error:', err);
        setError('Failed to load content');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAboutContent();
  }, []);

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Breadcrumb navigation */}
      <Breadcrumb
        paths={[
          { label: 'Home', to: '/' },
          { label: 'About Us' }
        ]}
      />

      <Typography variant="h4" component="h1" className="page-title" sx={{ mb: 2 }}>
        About Us
      </Typography>

      {/* About Us Section */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 6,
          mt: 6,
          flexWrap: 'wrap'
        }}
      >
        <Box
          sx={{
            flex: '0 0 40%',
            backgroundColor: '#e0e0e0',
            p: 4,
            minWidth: '300px',
            height: '250px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
            About Us
          </Typography>
          <Typography variant="body1">
            {content.aboutText || 'No about text available.'}
          </Typography>
        </Box>

        <Box sx={{ flex: '0 0 40%', textAlign: 'center', minWidth: '300px', mt: { xs: 2, sm: 0 } }}>
          <img
            src="/aboutus-image-1.png"
            alt="About Us"
            style={{ maxWidth: '90%', height: 'auto', maxHeight: '320px' }}
          />
        </Box>
      </Box>

      {/* Our Mission Section */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Box sx={{ flex: '0 0 40%', textAlign: 'center', minWidth: '300px', mb: { xs: 2, sm: 0 } }}>
          <img
            src="/aboutus-image-2.png"
            alt="Our Mission"
            style={{ maxWidth: '90%', height: 'auto', maxHeight: '320px' }}
          />
        </Box>

        <Box
          sx={{
            flex: '0 0 40%',
            backgroundColor: '#e0e0e0',
            p: 4,
            minWidth: '300px',
            height: '250px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
            Our Mission
          </Typography>
          <Typography variant="body1">
            {content.missionText || 'No mission text available.'}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default About;
