import React, { useEffect, useState } from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Typography, Box, Select, MenuItem, Dialog, DialogTitle, 
  DialogContent, DialogActions, Button
} from '@mui/material';
import axios from 'axios';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [groupedOrders, setGroupedOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:3001/api/orders');
      setOrders(response.data);
      
      const grouped = response.data.reduce((acc, order) => {
        const date = new Date(order.createdAt).toLocaleDateString();
        const key = `${order.email}_${date}`;
        
        if (!acc[key]) {
          acc[key] = {
            email: order.email,
            date,
            customerName: `${order.firstName} ${order.lastName}`,
            status: order.status,
            itemCount: 0,
            totalValue: 0,
            orders: [],
            orderIds: [] // Track all order IDs in this group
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
        
        return acc;
      }, {});
      
      setGroupedOrders(Object.values(grouped));
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders = statusFilter === 'all' 
    ? groupedOrders 
    : groupedOrders.filter(group => group.status === statusFilter);

  const handleStatusUpdate = async (orderGroup, newStatus) => {
    try {
      // Update all orders in the group
      await Promise.all(
        orderGroup.orderIds.map(orderId => 
          axios.put(`http://localhost:3001/api/orders/${orderId}`, { status: newStatus })
        )
      );
      
      // Update local state to reflect changes
      const updatedOrders = orders.map(order => 
        orderGroup.orderIds.includes(order.id) ? { ...order, status: newStatus } : order
      );
      
      setOrders(updatedOrders);
      
      // Update the grouped orders
      const updatedGroupedOrders = groupedOrders.map(group => 
        group.email === orderGroup.email && group.date === orderGroup.date
          ? { ...group, status: newStatus, orders: group.orders.map(o => ({ ...o, status: newStatus })) }
          : group
      );
      
      setGroupedOrders(updatedGroupedOrders);
      
      // Also update the selected order if it's the one being edited
      if (selectedOrder && selectedOrder.email === orderGroup.email && selectedOrder.date === orderGroup.date) {
        setSelectedOrder({
          ...selectedOrder,
          status: newStatus,
          orders: selectedOrder.orders.map(o => ({ ...o, status: newStatus }))
        });
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const formatPrice = (price) => {
    const numPrice = parseFloat(price) || 0;
    return numPrice.toFixed(2);
  };

  if (loading) {
    return <Typography>Loading orders...</Typography>;
  }

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
        Order Management
      </Typography>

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
            {filteredOrders.map((orderGroup) => (
              <TableRow 
                key={`${orderGroup.email}_${orderGroup.date}`}
                hover
                onClick={() => {
                  setSelectedOrder(orderGroup);
                  setDialogOpen(true);
                }}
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
                      bgcolor:
                        orderGroup.status === 'pending' ? 'orange' :
                        orderGroup.status === 'completed' ? 'green' :
                        orderGroup.status === 'cancelled' ? 'red' : 'grey',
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
                    sx={{ minWidth: 120 }}
                  >
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                    <MenuItem value="cancelled">Cancelled</MenuItem>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog 
        open={dialogOpen} 
        onClose={() => setDialogOpen(false)} 
        maxWidth="md" 
        fullWidth
      >
        <DialogTitle>Order Details</DialogTitle>
        <DialogContent dividers>
          {selectedOrder && (
            <>
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                  <strong>Customer:</strong> {selectedOrder.customerName}
                </Typography>
                <Typography variant="body2">
                  <strong>Email:</strong> {selectedOrder.email}
                </Typography>
                <Typography variant="body2">
                  <strong>Date:</strong> {selectedOrder.date}
                </Typography>
                <Typography variant="body2">
                  <strong>Status:</strong> 
                  <Box
                    component="span"
                    sx={{
                      ml: 1,
                      textTransform: 'capitalize',
                      fontWeight: 'bold',
                      color: '#fff',
                      bgcolor:
                        selectedOrder.status === 'pending' ? 'orange' :
                        selectedOrder.status === 'completed' ? 'green' :
                        selectedOrder.status === 'cancelled' ? 'red' : 'grey',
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

              <Box sx={{ mt: 2, textAlign: 'right' }}>
                <Typography variant="h6">
                  <strong>Order Total:</strong> ${formatPrice(selectedOrder.totalValue)}
                </Typography>
              </Box>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Orders;