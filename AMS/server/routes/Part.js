const express = require('express');
const router = express.Router();
const { Part, Product } = require('../models');
const { Op } = require('sequelize');

// Create a new part linked to a product
router.post('/', async (req, res) => {
  try {
    const { productId, partName, partNumber, price, quantity } = req.body;

    // Validate product exists
    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Create the part
    const newPart = await Part.create({ productId, partName, partNumber, price, quantity});

    res.status(201).json(newPart);
  } catch (error) {
    console.error('Error creating part:', error);
    res.status(500).json({ error: 'Failed to create part' });
  }
});

// Get all parts for a given product
router.get('/by-number/:partNumber', async (req, res) => {
  try {
    const { partNumber } = req.params;

    const part = await Part.findOne({ where: { partNumber } });

    if (!part) {
      return res.status(404).json({ error: 'Part not found' });
    }

    res.json(part);
  } catch (error) {
    console.error('Error fetching part by number:', error);
    res.status(500).json({ error: 'Failed to fetch part by number' });
  }
});

// Optional: Get all parts (for admin or debug)
router.get('/', async (req, res) => {
  try {
    const parts = await Part.findAll();
    res.json(parts);
  } catch (error) {
    console.error('Error fetching all parts:', error);
    res.status(500).json({ error: 'Failed to fetch parts' });
  }
});

// Optional: Delete a part by id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const part = await Part.findByPk(id);
    if (!part) {
      return res.status(404).json({ error: 'Part not found' });
    }

    await part.destroy();
    res.json({ message: 'Part deleted successfully' });
  } catch (error) {
    console.error('Error deleting part:', error);
    res.status(500).json({ error: 'Failed to delete part' });
  }
});

router.post('/frequently-bought', async (req, res) => {
  try {
    const { partIds } = req.body; // Array of part IDs currently in cart
    if (!partIds || partIds.length === 0) return res.json([]);

    // Find all parts that belong to the same products as the cart parts
    const cartParts = await Part.findAll({
      where: { id: partIds }
    });

    const productIds = cartParts.map(p => p.productId);

    // Find related parts in the same products, excluding the cart parts
    const relatedParts = await Part.findAll({
      where: {
        productId: productIds,
        id: { [Op.notIn]: partIds }
      },
      include: [{ model: Product, as: 'product' }]
    });

    res.json(
      relatedParts.map(part => ({
        id: part.id,
        partName: part.partName,
        partNumber: part.partNumber,
        price: part.price,
        productId: part.productId,
        productTitle: part.product?.title || ''
      }))
    );
  } catch (error) {
    console.error('Error fetching frequently bought together parts:', error);
    res.status(500).json({ error: 'Failed to fetch related parts' });
  }
});

router.get('/search/parts', async (req, res) => {
    try {
        const { q: query, productId } = req.query;
        
        let whereClause = {};
        
        if (productId) {
            whereClause.productId = productId;
        }
        
        if (query && query.trim().length > 0) {
            const searchTerm = query.trim().toLowerCase();
            whereClause[Op.or] = [
                sequelize.where(
                    sequelize.fn('LOWER', sequelize.col('partName')),
                    'LIKE',
                    `%${searchTerm}%`
                ),
                sequelize.where(
                    sequelize.fn('LOWER', sequelize.col('partNumber')),
                    'LIKE',
                    `%${searchTerm}%`
                )
            ];
        }

        const parts = await Part.findAll({
            where: whereClause,
            include: [{
                model: Product,
                as: 'product'
            }],
            order: [['partName', 'ASC']]
        });

        res.json({ results: parts });
    } catch (error) {
        console.error('Error searching parts:', error);
        res.status(500).json({ error: 'Parts search failed', results: [] });
    }
});

module.exports = router;
