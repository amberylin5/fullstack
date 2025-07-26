const express = require('express');
const router = express.Router();
const { Product, Part } = require('../models');
const { Op } = require('sequelize');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '..', '..', 'uploads'));
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });

// Helper to add imageUrl to product(s)
function addImageUrl(product, req) {
    if (!product) return product;
    const plain = product.toJSON ? product.toJSON() : product;
    if (plain.image) {
        plain.imageUrl = `${req.protocol}://${req.get('host')}/uploads/${plain.image}`;
    } else {
        plain.imageUrl = '';
    }
    return plain;
}

// In your server (e.g., server.js or routes file)
// products.js (backend)
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    const products = await Product.findAll({
      where: {
        [Op.or]: [
          { title: { [Op.like]: `%${q}%` } },
          { description: { [Op.like]: `%${q}%` } },
          { '$parts.partName$': { [Op.like]: `%${q}%` } },
          { '$parts.partNumber$': { [Op.like]: `%${q}%` } }
        ]
      },
      include: [{
        model: Part,
        as: 'parts'
      }]
    });
    res.json(products);
  } catch (error) {
    console.error('Error searching products:', error);
    res.status(500).json({ error: 'Failed to search products' });
  }
});

// GET /api/products - Get all products or filter by destination
router.get('/', async (req, res) => {
    try {
        const { destination } = req.query;
        
        let whereClause = {};
        if (destination) {
            whereClause.destination = destination;
        }

        const products = await Product.findAll({
            where: whereClause,
            order: [['createdAt', 'DESC']]
        });

        // Add imageUrl to each product
        const productsWithUrl = products.map(p => addImageUrl(p, req));
        res.json(productsWithUrl);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

// GET /api/products/:id - Get single product by ID
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        res.json(addImageUrl(product, req));
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ error: 'Failed to fetch product' });
    }
});

// POST /api/products - Create new product
router.post('/', upload.single('image'), async (req, res) => {
    try {
        const {
            title,
            description,
            price,
            destination,
            hotspots,
            lines,
            textBoxes
        } = req.body;

        let parsedHotspots = null, parsedLines = null, parsedTextBoxes = null;

        try {
            parsedHotspots = hotspots ? JSON.parse(hotspots) : null;
            parsedLines = lines ? JSON.parse(lines) : null;
            parsedTextBoxes = textBoxes ? JSON.parse(textBoxes) : null;
        } catch (err) {
            return res.status(400).json({ error: 'Invalid JSON in one of the fields' });
        }

        const productData = {
            title,
            description,
            price: price ? parseFloat(price) : null,
            destination,
            hotspots: parsedHotspots,
            lines: lines ? JSON.parse(lines) : null,
            textBoxes: textBoxes ? JSON.parse(textBoxes) : null,
            image: req.file ? req.file.filename : null
        };

        const product = await Product.create(productData);
        res.status(201).json(addImageUrl(product, req));
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ error: 'Failed to create product' });
    }
});

// PUT /api/products/:id - Update product
router.put('/:id', upload.single('image'), async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        const {
            title,
            description,
            price,
            destination,
            hotspots,
            lines,
            textBoxes
        } = req.body;

        const updateData = {
            title: title || product.title,
            description: description || product.description,
            price: price ? parseFloat(price) : product.price,
            destination: destination || product.destination,
            hotspots: hotspots ? JSON.parse(hotspots) : product.hotspots,
            lines: lines ? JSON.parse(lines) : product.lines,
            textBoxes: textBoxes ? JSON.parse(textBoxes) : product.textBoxes,
        };

        // Only update image if new file uploaded
        if (req.file) {
            updateData.image = req.file.filename;
        }

        await product.update(updateData);
        res.json(addImageUrl(product, req));
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ error: 'Failed to update product' });
    }
});

// DELETE /api/products/:id - Delete product
router.delete('/:id', async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        const { Part } = require('../models'); // Make sure this is imported at the top

        // Delete all parts linked to this product
        await Part.destroy({ where: { productId: product.id } });

        // Then delete the product
        await product.destroy();

        res.json({ message: 'Product and associated parts deleted successfully' });

    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ error: 'Failed to delete product' });
    }
});

// POST /api/products/upload - Upload image and return URL
router.post('/upload', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }
    // Return the accessible URL for the uploaded image
    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    res.json({ imageUrl });
});

module.exports = router;
// (No changes needed in this backend file for removing UI sections)