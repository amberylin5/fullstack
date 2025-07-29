import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box, Paper, Typography, Table, TableBody, TableCell, 
  TableContainer, TableHead, TableRow, Chip, CircularProgress,
  Alert
} from '@mui/material';
import axios from 'axios';

const OrderView = () => {
  const { orderId } = useParams();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`http://localhost:3001/api/orders`);
        
        // Filter orders by the specific order ID and group related orders
        const relatedOrders = response.data.filter(order => {
          // Find orders from the same customer and same date as the target order
          const targetOrder = response.data.find(o => o.id === parseInt(orderId));
          if (!targetOrder) return false;
          
          const targetDate = new Date(targetOrder.createdAt).toLocaleDateString();
          const orderDate = new Date(order.createdAt).toLocaleDateString();
          
          return order.email === targetOrder.email && orderDate === targetDate;
        });

        if (relatedOrders.length === 0) {
          setError('Order not found');
          return;
        }

        setOrders(relatedOrders);
      } catch (err) {
        console.error('Error fetching order details:', err);
        setError('Failed to fetch order details');
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId]);

  const formatPrice = (price) => {
    const numPrice = parseFloat(price) || 0;
    return numPrice.toFixed(2);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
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

  if (orders.length === 0) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="info">No order found with ID: {orderId}</Alert>
      </Box>
    );
  }

  const firstOrder = orders[0];
  const totalValue = orders.reduce((sum, order) => {
    const price = parseFloat(order.price) || 0;
    const quantity = parseInt(order.quantity) || 0;
    return sum + (price * quantity);
  }, 0);

  return (
    <Box sx={{ p: 4, maxWidth: 800, mx: 'auto' }}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom align="center">
          Order Details
        </Typography>
        
        <Typography variant="h6" color="primary" gutterBottom align="center">
          Order ID: #{orderId}
        </Typography>

        {/* Customer Information */}
        <Box sx={{ mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
          <Typography variant="h6" gutterBottom>Customer Information</Typography>
          <Typography><strong>Name:</strong> {firstOrder.firstName} {firstOrder.lastName}</Typography>
          <Typography><strong>Email:</strong> {firstOrder.email}</Typography>
          <Typography><strong>Contact:</strong> {firstOrder.contactNumber}</Typography>
          <Typography><strong>Zip Code:</strong> {firstOrder.zipCode}</Typography>
          <Typography><strong>Order Date:</strong> {new Date(firstOrder.createdAt).toLocaleDateString()}</Typography>
          <Box sx={{ mt: 1 }}>
            <Chip 
              label={firstOrder.status.toUpperCase()} 
              color={
                firstOrder.status === 'pending' ? 'warning' :
                firstOrder.status === 'completed' ? 'success' :
                firstOrder.status === 'cancelled' ? 'error' : 'default'
              }
              variant="filled"
            />
          </Box>
        </Box>

        {/* Order Items */}
        <Typography variant="h6" gutterBottom>Order Items</Typography>
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Product</strong></TableCell>
                <TableCell align="right"><strong>Price</strong></TableCell>
                <TableCell align="right"><strong>Quantity</strong></TableCell>
                <TableCell align="right"><strong>Total</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => {
                const price = parseFloat(order.price) || 0;
                const quantity = parseInt(order.quantity) || 0;
                const partName = order.part?.partName || order.partName || 'Unknown Product';
                
                return (
                  <TableRow key={order.id}>
                    <TableCell>{partName}</TableCell>
                    <TableCell align="right">${formatPrice(price)}</TableCell>
                    <TableCell align="right">{quantity}</TableCell>
                    <TableCell align="right">${formatPrice(price * quantity)}</TableCell>
                  </TableRow>
                );
              })}
              <TableRow>
                <TableCell colSpan={3} align="right">
                  <Typography variant="h6"><strong>Total:</strong></Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography variant="h6" color="primary">
                    <strong>${formatPrice(totalValue)}</strong>
                  </Typography>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>

        {/* QR Code Section (placeholder for future implementation) */}
        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Share this order: {window.location.href}
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default OrderView;