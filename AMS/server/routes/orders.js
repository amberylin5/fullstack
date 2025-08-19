const express = require('express');
const router = express.Router();
const { Order, CartItem, Part, Account, sequelize } = require('../models'); // Changed 'orders' to 'Order'
const { Op } = require('sequelize');
const authMiddleware = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

// POST /api/orders - Create new order from cart
router.post('/', async (req, res) => {
  try {
    const { customerInfo, cartItems } = req.body;

    // Validate required fields
    if (!customerInfo?.email) {
      return res.status(400).json({ error: 'User email is required' });
    }

    // Verify account exists
    const account = await Account.findOne({ 
      where: { email: customerInfo.email } 
    });
    if (!account) {
      return res.status(404).json({ error: 'Account not found' });
    }

    // Validate cart items
    if (!cartItems || cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Check if this is an RFQ order
    const hasRfqItems = cartItems.some(item => 
      !item.part?.price || item.part?.price === 0
    );

    // Generate a unique order group ID for this checkout session
    const orderGroupId = uuidv4();

    // Create order in transaction
    const orderItems = await sequelize.transaction(async (transaction) => {
      // Create order items - using Order directly
      const createdOrderItems = await Promise.all(
        cartItems.map(item => 
          Order.create({
            ...customerInfo,
            orderGroupId, // Add the same group ID to all items in this checkout
            partId: item.partId,
            partName: item.part?.partName || 'Unknown Product',
            price: item.part?.price || 0,
            quantity: item.quantity,
            discount: item.discount || 0,
            status: 'pending',
            isRfq: !item.part?.price || item.part?.price === 0,
            rfqStatus: hasRfqItems ? 'pending' : null
          }, { transaction })
        )
      );

      // Clear cart
      await CartItem.destroy({
        where: { email: customerInfo.email },
        transaction
      });

      return createdOrderItems;
    });

    res.status(201).json({
      success: true,
      orderGroupId, // Return the group ID to frontend
      isRfq: hasRfqItems,
      message: hasRfqItems 
        ? 'RFQ submitted successfully. You will receive a quotation by email.' 
        : 'Order created successfully'
    });

  } catch (err) {
    console.error('Order creation error:', err);
    res.status(500).json({ 
      error: 'Failed to create order',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

// GET /api/orders/recent - MOVED BEFORE /:email route to avoid conflicts
router.get('api/recent', async (req, res) => {
  try {
    const email = req.headers['useremail']; // Note: lowercase
    
    if (!email) {
      return res.status(400).json({ error: 'Missing userEmail header' });
    }
    
    // Verify the email exists in accounts (security check)
    const account = await Account.findOne({ where: { email } });
    if (!account) {
      return res.status(404).json({ error: 'Account not found' });
    }
    
    const recentOrders = await Order.findAll({
      where: { email: email },
      order: [['createdAt', 'DESC']],
      limit: 5,
      include: [{
        model: Part,
        as: 'part',
        attributes: ['partName'],
        required: false // Use LEFT JOIN instead of INNER JOIN
      }]
    });
    
    res.json(recentOrders);
  } catch (err) {
    console.error('Error fetching recent orders:', err);
    res.status(500).json({ 
      error: 'Failed to fetch orders',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});
// GET /api/orders - Get all orders
router.get('/', async (req, res) => {
  try {
    const allOrders = await Order.findAll({ // Fixed: changed 'orders' to 'Order' and variable name
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: Part,
          as: 'part',
          attributes: ['partName']
        }
      ]
    });
    
    res.json(allOrders);
  } catch (err) {
    console.error('Error fetching orders:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// GET /api/orders/:email - Get orders for specific user
router.get('/:email', authMiddleware, async (req, res) => {
  try {
    // Note: This route assumes you have req.user set up in your auth middleware
    // If not, you might want to remove this authorization check
    // if (req.user.email !== req.params.email && req.user.role !== 'admin') {
    //   return res.status(403).json({ error: 'Unauthorized' });
    // }

    const userOrders = await Order.findAll({ // Fixed: changed 'orders' to 'Order' and variable name
      where: { email: req.params.email },
      order: [['createdAt', 'DESC']],
      limit: 5,
      include: [{
        model: Part,
        as: 'part',
        attributes: ['partName']
      }]
    });
    
    res.json(userOrders);
  } catch (err) {
    console.error('Error fetching user orders:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// GET /api/orders/:email/:date - Get order details for specific customer/date
router.get('/:email/:date', async (req, res) => {
  try {
    const orderDetails = await Order.findAll({ // Fixed: changed 'orders' to 'Order' and variable name
      where: {
        email: req.params.email,
        createdAt: {
          [Op.between]: [
            new Date(req.params.date),
            new Date(new Date(req.params.date).getTime() + 86400000) // +1 day
          ]
        }
      },
      include: [{
        model: Part,
        as: 'part'
      }]
    });
    
    res.json(orderDetails);
  } catch (err) {
    console.error('Error fetching order details:', err);
    res.status(500).json({ error: 'Failed to fetch order details' });
  }
});

// PUT /api/orders/:id - Update order status
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ['pending', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        error: 'Invalid status. Must be one of: pending, completed, cancelled' 
      });
    }

    // Find and update the order
    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await order.update({ status });

    // Return updated order with part information
    const updatedOrder = await Order.findByPk(id, {
      include: [
        {
          model: Part,
          as: 'part',
          attributes: ['partName']
        }
      ]
    });

    res.json({
      success: true,
      message: 'Order status updated successfully',
      order: updatedOrder
    });

  } catch (err) {
    console.error('Error updating order status:', err);
    res.status(500).json({ 
      error: 'Failed to update order status',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

router.patch('/:id/rfq', async (req, res) => {
  try {
    const { id } = req.params;
    const { rfqStatus, quotedPrice, adminNotes } = req.body;

    // Validate RFQ status
    const validStatuses = ['pending', 'quoted', 'rejected'];
    if (!validStatuses.includes(rfqStatus)) {
      return res.status(400).json({ 
        error: 'Invalid status. Must be one of: pending, quoted, rejected' 
      });
    }

    // Find and update the order
    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (!order.isRfq) {
      return res.status(400).json({ error: 'This is not an RFQ order' });
    }

    const updates = {
      rfqStatus,
      quotedPrice: rfqStatus === 'quoted' ? quotedPrice : null,
      adminNotes
    };

    if (rfqStatus === 'quoted' && !quotedPrice) {
      return res.status(400).json({ error: 'Quoted price is required' });
    }

    await order.update(updates);

    // TODO: Send email notification to customer here

    res.json({
      success: true,
      message: 'RFQ status updated successfully',
      order
    });

  } catch (err) {
    console.error('Error updating RFQ status:', err);
    res.status(500).json({ 
      error: 'Failed to update RFQ status',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

// GET /api/orders/group/:orderGroupId - Get orders by group ID
router.get('/group/:orderGroupId', async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { orderGroupId: req.params.orderGroupId },
      include: [{
        model: Part,
        as: 'part',
        attributes: ['partName']
      }],
      order: [['createdAt', 'ASC']]
    });

    if (orders.length === 0) {
      return res.status(404).json({ error: 'Order group not found' });
    }

    res.json({
      orderGroupId: req.params.orderGroupId,
      customerInfo: {
        firstName: orders[0].firstName,
        lastName: orders[0].lastName,
        email: orders[0].email,
        contactNumber: orders[0].contactNumber,
        zipCode: orders[0].zipCode
      },
      createdAt: orders[0].createdAt,
      items: orders,
      totalValue: orders.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    });
  } catch (err) {
    console.error('Error fetching order group:', err);
    res.status(500).json({ error: 'Failed to fetch order group' });
  }
});

module.exports = router;