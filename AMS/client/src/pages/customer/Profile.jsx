import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import '../../styles/PageLayout.css';
import Breadcrumb from '../../components/Breadcrumb';

const Profile = () => {
  const navigate = useNavigate();
  const [userInfo, setUserInfo] = useState({ email: '', createdAt: '' });
  const [recentOrders, setRecentOrders] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch profile
  const fetchUserProfile = useCallback(async () => {
    try {
      const email = localStorage.getItem('userEmail') || '';
      console.log('Fetching profile for:', localStorage);
      const createdAt = localStorage.getItem('createdAt') || '';
      setUserInfo({ email, createdAt });
      return !!email; // true if email exists
    } catch (err) {
      console.error('Profile fetch error:', err);
      setError(err.message);
      return false;
    }
  }, []);

  // Fetch recent orders (last 5)
  const fetchRecentOrders = useCallback(async () => {
    try {
      const email = localStorage.getItem("userEmail")
      console.log('Fetching recent orders for:', email);
      const response = await fetch('/api/orders/recent', {
        credentials: 'include',
        headers: { 
          'Content-Type': 'application/json',
          'useremail': email
        },
      });
      
      console.log("response", response);
      if (!response.ok) throw new Error(`Failed to fetch orders: ${response.status}`);

      const orders = await response.json();
      
      // Process the orders for display
      const processedOrders = orders.map(order => ({
        id: order.id,
        date: new Date(order.createdAt).toLocaleDateString(),
        status: order.status,
        total: `$${(order.price * order.quantity).toFixed(2)}`,
        partName: order.part?.partName || 'Unknown Product'
      }));
      
      setRecentOrders(processedOrders || []);
    } catch (err) {
      console.error('Orders fetch error:', err);
      setError(prev => prev || err.message);
    }
  }, []);

  const loadProfileData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const authenticated = await fetchUserProfile();
      if (!authenticated) {
        setIsLoggedIn(false);
        return;
      }

      setIsLoggedIn(true);
      await fetchRecentOrders();
    } catch (err) {
      console.error('Data loading error:', err);
      setError(err.message);
      setIsLoggedIn(false);
    } finally {
      setLoading(false);
    }
  }, [fetchUserProfile, fetchRecentOrders]);

  useEffect(() => {
    loadProfileData();
  }, [loadProfileData]);

  const handleChangePassword = useCallback(() => {
    if (!isLoggedIn) {
      alert('Please log in to change your password');
      navigate('/account/login');
      return;
    }
    navigate('/account/forgot-password');
  }, [isLoggedIn, navigate]);

  const handleLogout = useCallback(async () => {
    try {
      await fetch('/api/accounts/logout', { method: 'POST', credentials: 'include' });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setIsLoggedIn(false);
      setUserInfo({ email: '', createdAt: '' });
      setRecentOrders([]);
      navigate('/account/login');
    }
  }, [navigate]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Breadcrumb paths={[{ label: 'Home', to: '/' }, { label: 'Profile' }]} />

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {!isLoggedIn && !loading && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Please log in to view your profile information.
          <Button color="inherit" size="small" onClick={() => navigate('/account/login')} sx={{ ml: 1 }}>Login</Button>
        </Alert>
      )}

      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography variant="h3" component="h1" sx={{ color: '#d32f2f', fontWeight: 'bold', mb: 1 }}>
          Your Profile
        </Typography>
        <Typography variant="h6" sx={{ color: '#666' }}>
          {isLoggedIn ? 'Welcome to your profile dashboard' : 'Log in to access your profile'}
        </Typography>
      </Box>

      {/* Profile info */}
      <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 3, border: '1px solid #e0e0e0', opacity: isLoggedIn ? 1 : 0.7 }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold', borderBottom: '2px solid #333', pb: 1, display: 'inline-block' }}>
          My info
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography sx={{ minWidth: '100px', fontWeight: 500 }}>Email:</Typography>
            <TextField
              fullWidth
              value={userInfo.email}
              placeholder={!isLoggedIn ? 'Please log in to view email' : ''}
              variant="outlined"
              InputProps={{
                readOnly: true,
              }}
              sx={{ maxWidth: '400px' }}
              disabled={!isLoggedIn}
            />
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <Button variant="outlined" onClick={handleChangePassword} disabled={!isLoggedIn} sx={{
              borderColor: '#9c27b0', color: '#9c27b0',
              '&:hover': { borderColor: '#7b1fa2', backgroundColor: 'rgba(156, 39, 176, 0.04)' },
              '&:disabled': { borderColor: '#ccc', color: '#ccc' }
            }}>
              CHANGE PASSWORD
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Recent orders */}
      <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 3, border: '1px solid #e0e0e0', opacity: isLoggedIn ? 1 : 0.7 }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold', borderBottom: '2px solid #333', pb: 1, display: 'inline-block' }}>
          Recent Orders
        </Typography>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold', borderBottom: '2px solid #ddd' }}>Order ID</TableCell>
                <TableCell sx={{ fontWeight: 'bold', borderBottom: '2px solid #ddd' }}>Product</TableCell>
                <TableCell sx={{ fontWeight: 'bold', borderBottom: '2px solid #ddd' }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 'bold', borderBottom: '2px solid #ddd' }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 'bold', borderBottom: '2px solid #ddd' }}>Total</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {!isLoggedIn ? (
                <TableRow>
                  <TableCell colSpan={5} sx={{ textAlign: 'center', py: 4, color: '#666' }}>
                    Please log in to view your orders
                  </TableCell>
                </TableRow>
              ) : recentOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} sx={{ textAlign: 'center', py: 4, color: '#666' }}>
                    No recent orders found
                  </TableCell>
                </TableRow>
              ) : (
                recentOrders.map((order, index) => (
                  <TableRow key={order.id || index}>
                    <TableCell>{order.id}</TableCell>
                    <TableCell>{order.partName}</TableCell>
                    <TableCell>{order.date}</TableCell>
                    <TableCell>{order.status}</TableCell>
                    <TableCell>{order.total}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Action buttons */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Button variant="contained" size="large" onClick={() => navigate('/admin/home')} disabled={!isLoggedIn} sx={{ backgroundColor: '#1976d2', color: 'white', px: 4, py: 1.5, fontSize: '1rem', '&:hover': { backgroundColor: '#1565c0' }, '&:disabled': { backgroundColor: '#ccc' } }}>
          GO TO ADMIN PAGE
        </Button>

        <Button variant="contained" size="large" component="a" href="/account/login" target="_blank" rel="noopener noreferrer" sx={{ backgroundColor: '#1976d2', color: 'white', px: 4, py: 1.5, fontSize: '1rem', '&:hover': { backgroundColor: '#1565c0' } }}>
          LOGIN (NEW TAB)
        </Button>

        <Button variant="outlined" size="large" onClick={handleLogout} sx={{ borderColor: '#9c27b0', color: '#9c27b0', px: 4, py: 1.5, fontSize: '1rem', '&:hover': { borderColor: '#7b1fa2', backgroundColor: 'rgba(156, 39, 176, 0.04)' } }}>
          {isLoggedIn ? 'LOG OUT' : 'LOG IN'}
        </Button>
      </Box>
    </Box>
  );
};

export default Profile;