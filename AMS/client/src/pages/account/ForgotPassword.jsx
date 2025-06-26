import React, { useState } from 'react';
import { Box, TextField, Button, Typography, Paper, Alert } from '@mui/material';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [alert, setAlert] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    try {
      const res = await fetch('http://localhost:3002/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (res.ok) {
        setSubmitted(true);
        setAlert({ type: 'success', message: data.message });
      } else {
        setAlert({ type: 'error', message: data.message });
      }
    } catch (err) {
      console.error('Forgot password error:', err);
      setAlert({ type: 'error', message: 'Server error. Please try again.' });
    }
  };

  return (
    <Box
      component={Paper}
      sx={{
        p: 4,
        maxWidth: 400,
        mx: 'auto',
        mt: 8,
        textAlign: 'center',
      }}
    >
      <Typography variant="h5" mb={3}>
        Forgot Password
      </Typography>

      {alert && <Alert severity={alert.type} sx={{ mb: 2 }}>{alert.message}</Alert>}

      {!submitted && (
        <>
          <TextField
            type="email"
            label="Enter your email"
            fullWidth
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            sx={{ mb: 3 }}
          />
          <Button
            variant="contained"
            fullWidth
            onClick={handleSubmit}
            sx={{ backgroundColor: '#002b5c' }}
          >
            Send Reset Link
          </Button>
        </>
      )}
    </Box>
  );
};

export default ForgotPassword;
