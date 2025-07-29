import React, { useEffect, useState } from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Typography, Box, Select, MenuItem, Button, Alert, CircularProgress,
  Card, CardContent, Divider
} from '@mui/material';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [groupedOrders, setGroupedOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);
  
  const navigate = useNavigate();
  const { orderGroupId } = useParams();

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get('http://localhost:3001/api/orders');
      setOrders(response.data);
      
      const grouped = response.data.reduce((acc, order) => {
        const date = new Date(order.createdAt).toLocaleDateString();
        const key = `${order.email}_${date}`.replace(/[^a-zA-Z0-9]/g, '_');
        
        if (!acc[key]) {
          acc[key] = {
            id: key,
            email: order.email,
            date,
            customerName: `${order.firstName} ${order.lastName}`,
            status: order.status,
            itemCount: 0,
            totalValue: 0,
            orders: [],
            orderIds: [],
            shippingAddress: order.shippingAddress || 'N/A',
            phoneNumber: order.phoneNumber || 'N/A',
            paymentMethod: order.paymentMethod || 'N/A'
          };
        }
        
        acc[key].itemCount += 1;
        const price = parseFloat(order.price) || 0;
        const quantity = parseInt(order.quantity) || 0;
        acc[key].totalValue += (price * quantity);
        acc[key].orders.push({
          ...order,
          price: price,
          quantity: quantity
        });
        acc[key].orderIds.push(order.id);
        const statuses = [...acc[key].orders.map(o => o.status), order.status];
        if (statuses.includes('pending')) {
          acc[key].status = 'pending';
        } else if (statuses.includes('cancelled')) {
          acc[key].status = 'cancelled';
        } else if (statuses.every(s => s === 'completed')) {
          acc[key].status = 'completed';
        }
        
        return acc;
      }, {});
      
      setGroupedOrders(Object.values(grouped));
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('Failed to fetch orders. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Handle opening/closing the details view based on URL
  useEffect(() => {
    if (!orderGroupId) {
      setSelectedOrder(null);
      return;
    }

    if (groupedOrders.length > 0) {
      const foundOrder = groupedOrders.find(group => group.id === orderGroupId);
      if (foundOrder) {
        setSelectedOrder(foundOrder);
      } else {
        // Invalid orderGroupId in URL
        navigate('/admin/orders', { replace: true });
      }
    }
  }, [orderGroupId, groupedOrders, navigate]);

  const handleOpenOrderDetails = (orderGroup) => {
    navigate(`/admin/orders/${orderGroup.id}`);
  };

  const handleCloseOrderDetails = () => {
    navigate('/admin/orders');
  };

  const filteredOrders = statusFilter === 'all' 
    ? groupedOrders 
    : groupedOrders.filter(group => group.status === statusFilter);

  const handleStatusUpdate = async (orderGroup, newStatus) => {
    try {
      setUpdating(true);
      setError(null);
      
      const updatePromises = orderGroup.orderIds.map(orderId => 
        axios.put(`http://localhost:3001/api/orders/${orderId}`, { status: newStatus })
      );
      
      await Promise.all(updatePromises);
      
      const updatedOrders = orders.map(order => 
        orderGroup.orderIds.includes(order.id) ? { ...order, status: newStatus } : order
      );
      
      setOrders(updatedOrders);
      
      const updatedGroupedOrders = groupedOrders.map(group => 
        group.email === orderGroup.email && group.date === orderGroup.date
          ? { ...group, status: newStatus, orders: group.orders.map(o => ({ ...o, status: newStatus })) }
          : group
      );
      
      setGroupedOrders(updatedGroupedOrders);
      
      if (selectedOrder && selectedOrder.email === orderGroup.email && selectedOrder.date === orderGroup.date) {
        setSelectedOrder({
          ...selectedOrder,
          status: newStatus,
          orders: selectedOrder.orders.map(o => ({ ...o, status: newStatus }))
        });
      }
    } catch (err) {
      console.error('Error updating status:', err);
      setError(`Failed to update order status: ${err.response?.data?.error || err.message}`);
      await fetchOrders();
    } finally {
      setUpdating(false);
    }
  };

  const formatPrice = (price) => {
    const numPrice = parseFloat(price) || 0;
    return numPrice.toFixed(2);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'orange';
      case 'completed': return 'green';
      case 'cancelled': return 'red';
      default: return 'grey';
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 4, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading orders...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
        Order Management
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {updating && (
        <Alert severity="info" sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <CircularProgress size={20} sx={{ mr: 2 }} />
            Updating order status...
          </Box>
        </Alert>
      )}

      {!selectedOrder ? (
        <>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ mb: 2, minWidth: 150 }}
          >
            <MenuItem value="all">All Orders</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
            <MenuItem value="cancelled">Cancelled</MenuItem>
          </Select>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Customer</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Items</TableCell>
                  <TableCell>Total Value</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Typography variant="body2" color="textSecondary">
                        No orders found
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders.map((orderGroup) => (
                    <TableRow 
                      key={orderGroup.id}
                      hover
                      onClick={() => handleOpenOrderDetails(orderGroup)}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell>{orderGroup.customerName}</TableCell>
                      <TableCell>{orderGroup.date}</TableCell>
                      <TableCell>{orderGroup.itemCount}</TableCell>
                      <TableCell>${formatPrice(orderGroup.totalValue)}</TableCell>
                      <TableCell>
                        <Box
                          sx={{
                            textTransform: 'capitalize',
                            fontWeight: 'bold',
                            color: '#fff',
                            bgcolor: getStatusColor(orderGroup.status),
                            borderRadius: '5px',
                            px: 2,
                            py: 0.5,
                            textAlign: 'center',
                            display: 'inline-block',
                          }}
                        >
                          {orderGroup.status}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={orderGroup.status}
                          onChange={(e) => handleStatusUpdate(orderGroup, e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          disabled={updating}
                          sx={{ minWidth: 120 }}
                        >
                          <MenuItem value="pending">Pending</MenuItem>
                          <MenuItem value="completed">Completed</MenuItem>
                          <MenuItem value="cancelled">Cancelled</MenuItem>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      ) : (
        <Box>
          <Button 
            variant="outlined" 
            onClick={handleCloseOrderDetails}
            sx={{ mb: 2 }}
          >
            Back to Orders
          </Button>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Order Details
              </Typography>
              
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1">
                  <strong>Customer:</strong> {selectedOrder.customerName}
                </Typography>
                <Typography variant="body1">
                  <strong>Email:</strong> {selectedOrder.email}
                </Typography>
                <Typography variant="body1">
                  <strong>Phone:</strong> {selectedOrder.phoneNumber}
                </Typography>
                <Typography variant="body1">
                  <strong>Order Date:</strong> {selectedOrder.date}
                </Typography>
                <Typography variant="body1">
                  <strong>Shipping Address:</strong> {selectedOrder.shippingAddress}
                </Typography>
                <Typography variant="body1">
                  <strong>Payment Method:</strong> {selectedOrder.paymentMethod}
                </Typography>
                <Typography variant="body1">
                  <strong>Status:</strong> 
                  <Box
                    component="span"
                    sx={{
                      ml: 1,
                      textTransform: 'capitalize',
                      fontWeight: 'bold',
                      color: '#fff',
                      bgcolor: getStatusColor(selectedOrder.status),
                      borderRadius: '5px',
                      px: 1,
                      py: 0.5,
                      display: 'inline-block',
                    }}
                  >
                    {selectedOrder.status}
                  </Box>
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom>
                Order Items
              </Typography>
              
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Product</TableCell>
                      <TableCell>Price</TableCell>
                      <TableCell>Quantity</TableCell>
                      <TableCell>Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedOrder.orders.map((item) => {
                      const price = parseFloat(item.price) || 0;
                      const quantity = parseInt(item.quantity) || 0;
                      const partName = item.part?.partName || item.partName || 'Unknown Product';
                      
                      return (
                        <TableRow key={item.id}>
                          <TableCell>{partName}</TableCell>
                          <TableCell>${formatPrice(price)}</TableCell>
                          <TableCell>{quantity}</TableCell>
                          <TableCell>${formatPrice(price * quantity)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>

              <Box sx={{ mt: 3, textAlign: 'right' }}>
                <Typography variant="h6">
                  <strong>Order Total:</strong> ${formatPrice(selectedOrder.totalValue)}
                </Typography>
              </Box>

              <Box sx={{ mt: 3 }}>
                <Select
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusUpdate(selectedOrder, e.target.value)}
                  disabled={updating}
                  sx={{ minWidth: 150 }}
                >
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="cancelled">Cancelled</MenuItem>
                </Select>
              </Box>
            </CardContent>
          </Card>
        </Box>
      )}
    </Box>
  );
};

export default Orders;