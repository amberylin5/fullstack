import React, { useState, useEffect } from 'react';
import { Box, Button, Typography, Paper, Stack } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import '../styles/PageLayout.css';

const DeleteAccount = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isDeleted, setIsDeleted] = useState(false);

  const handleDelete = async () => {
    try {
      const res = await fetch(`http://localhost:3002/api/accounts/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setIsDeleted(true);
      } else {
        const error = await res.json();
        alert('Failed to delete: ' + error.message);
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Server error. Try again.');
    }
  };

  return (
    <Box
      component={Paper}
      elevation={3}
      sx={{
        maxWidth: 500,
        mx: 'auto',
        mt: 10,
        p: 4,
        borderRadius: 3,
        textAlign: 'center',
      }}
    >
      {isDeleted ? (
        <>
          <Typography variant="h6" fontWeight="bold" mb={3}>
            User successfully deleted
          </Typography>
          <Button
            variant="contained"
            sx={{ backgroundColor: '#002b5c', px: 4 }}
            onClick={() => navigate('/admin/accounts')}
          >
            Return to Users
          </Button>
        </>
      ) : (
        <>
          <Typography variant="h6" fontWeight="bold" mb={3}>
            Are you sure you want to delete this user?
          </Typography>
          <Stack direction="row" spacing={2} justifyContent="center">
            <Button
              variant="outlined"
              color="inherit"
              onClick={() => navigate('/admin/accounts')}
              sx={{ px: 4 }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={handleDelete}
              sx={{ px: 4 }}
            >
              Delete
            </Button>
          </Stack>
        </>
      )}
    </Box>
  );
};

export default DeleteAccount;
