import React, { useState } from 'react';
import { Box, TextField, Button, Typography, Tabs, Tab, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [tab, setTab] = useState(0); // 0 = Sign In, 1 = Create Account
  const [form, setForm] = useState({ email: '', password: '' });
  const [alert, setAlert] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setAlert(null);
    
    const endpoint = tab === 0 ? '/api/auth/login' : '/api/auth/register';
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
        credentials: 'include' // Important for sessions
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      setAlert({ type: 'success', message: data.message });

      // Store minimal user data in localStorage
      if (data.email && data.role) {
        localStorage.setItem('userEmail', data.email);
        localStorage.setItem('userRole', data.role);
        if (data.firstName) {
          localStorage.setItem('userFirstName', data.firstName);
        }
      }

      // Redirect based on role
      if (tab === 0) {
        setTimeout(() => {
          navigate(data.role === 'admin' ? '/admin/home' : '/');
        }, 1000);
      } else {
        // After registration, switch to login tab
        setTimeout(() => {
          setTab(0);
          setForm({ email: form.email, password: '' }); // Keep email, clear password
        }, 1000);
      }
      
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      {/* Left side with logo */}
      <Box
        sx={{
          width: '40%',
          bgcolor: '#002b5c',
          color: 'white',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <img src="/logo.png" alt="Logo" style={{ width: 150, marginBottom: 20 }} />
        <Typography variant="h6">Genuine Spare Parts Leader</Typography>
      </Box>

      {/* Right side with form */}
      <Box
        sx={{
          width: '60%',
          p: 6,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <Typography variant="h4" gutterBottom>
          Welcome to Auto Machinery
        </Typography>
        <Typography variant="subtitle1" gutterBottom>
          {tab === 0 ? 'Sign in to your account' : 'Create a new account'}
        </Typography>

        {tab === 0 && (
          <Typography
            variant="body2"
            sx={{ mt: 1, cursor: 'pointer', color: 'primary.main' }}
            onClick={() => navigate('/account/forgot-password')}
          >
            Forgot Password?
          </Typography>
        )}

        <Tabs value={tab} onChange={(e, val) => setTab(val)} sx={{ mb: 2 }}>
          <Tab label="Sign In" />
          <Tab label="Create Account" />
        </Tabs>

        {alert && (
          <Alert severity={alert.type} sx={{ mb: 2 }}>
            {alert.message}
          </Alert>
        )}

        <TextField
          name="email"
          label="Email"
          type="email"
          fullWidth
          margin="normal"
          value={form.email}
          onChange={handleChange}
          disabled={isLoading}
        />
        <TextField
          name="password"
          label="Password"
          type="password"
          fullWidth
          margin="normal"
          value={form.password}
          onChange={handleChange}
          disabled={isLoading}
          inputProps={{
            minLength: tab === 1 ? 6 : undefined // Only enforce min length for registration
          }}
        />

        <Button
          variant="contained"
          fullWidth
          onClick={handleSubmit}
          sx={{ mt: 3 }}
          disabled={isLoading || !form.email || !form.password || (tab === 1 && form.password.length < 6)}
        >
          {isLoading ? 'Processing...' : tab === 0 ? 'Sign In' : 'Create Account'}
        </Button>
      </Box>
    </Box>
  );
};

export default Login;