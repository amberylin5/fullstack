import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';

const ProtectedAdminRoute = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const checkAdminAccess = () => {
      try {
        const userRole = localStorage.getItem('userRole');
        const userEmail = localStorage.getItem('userEmail');
        
        // Check if user is logged in and has admin role
        if (!userEmail || !userRole) {
          setIsAuthorized(false);
        } else if (userRole === 'admin') {
          setIsAuthorized(true);
        } else {
          setIsAuthorized(false);
        }
      } catch (error) {
        console.error('Error checking admin access:', error);
        setIsAuthorized(false);
      } finally {
        setLoading(false);
      }
    };

    checkAdminAccess();
  }, []);

  if (loading) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          flexDirection: 'column',
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          gap: 2 
        }}
      >
        <CircularProgress />
        <Typography>Verifying access...</Typography>
      </Box>
    );
  }

  if (!isAuthorized) {
    // Redirect non-admin users to customer dashboard
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedAdminRoute;