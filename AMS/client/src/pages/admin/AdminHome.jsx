import React, { useState } from 'react';
import { Box, TextField, Button, Typography, Paper, Grid } from '@mui/material';

const AdminHome = () => {
  const [homeContent, setHomeContent] = useState({
    title: 'Welcome to Our Store',
    subtitle: 'Your one-stop shop for quality products',
    description: 'We provide the best products with excellent service and support.',
    featuredText: 'Featured Products and Services'
  });

  const handleInputChange = (field, value) => {
    setHomeContent(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    // Here you would typically save to database or context
    console.log('Saving home content:', homeContent);
    alert('Home page content saved successfully!');
  };

  const handleReset = () => {
    setHomeContent({
      title: 'Welcome to Our Store',
      subtitle: 'Your one-stop shop for quality products',
      description: 'We provide the best products with excellent service and support.',
      featuredText: 'Featured Products and Services'
    });
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom color="primary">
        Edit Home Page Content
      </Typography>
      
      {/* Preview Section */}
      <Paper sx={{ p: 3, mb: 3, backgroundColor: '#f5f5f5' }}>
        <Typography variant="h6" gutterBottom color="secondary">
          📱 Live Preview:
        </Typography>
        <Typography variant="h4" gutterBottom>{homeContent.title}</Typography>
        <Typography variant="h5" color="text.secondary" gutterBottom>
          {homeContent.subtitle}
        </Typography>
        <Typography variant="body1" paragraph>
          {homeContent.description}
        </Typography>
        <Typography variant="h6" color="primary">
          {homeContent.featuredText}
        </Typography>
      </Paper>

      {/* Edit Form */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          ✏️ Edit Content:
        </Typography>
        
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Main Title"
              value={homeContent.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              variant="outlined"
            />
          </Grid>
          
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Subtitle"
              value={homeContent.subtitle}
              onChange={(e) => handleInputChange('subtitle', e.target.value)}
              variant="outlined"
            />
          </Grid>
          
          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Description"
              value={homeContent.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              variant="outlined"
            />
          </Grid>
          
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Featured Section Text"
              value={homeContent.featuredText}
              onChange={(e) => handleInputChange('featuredText', e.target.value)}
              variant="outlined"
            />
          </Grid>
        </Grid>
        
        <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={handleSave}
            size="large"
          >
            💾 Save Changes
          </Button>
          <Button 
            variant="outlined" 
            color="secondary" 
            onClick={handleReset}
            size="large"
          >
            🔄 Reset
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default AdminHome;