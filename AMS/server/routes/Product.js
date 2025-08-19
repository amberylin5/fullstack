const express = require('express');
const router = express.Router();
const { Product, Part, sequelize } = require('../models');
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

function cleanDescription(description) {
    if (!description) return '';
    if (Array.isArray(description)) return description.join('\n');
    if (typeof description === 'object') return JSON.stringify(description);
    return String(description);
}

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
        const product = await Product.findByPk(req.params.id, {
            include: [{
                model: Part,
                as: 'parts',
                required: false,
                attributes: ['id', 'partName', 'partNumber', 'price', 'quantity']
            }]
        });
        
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
// Update the POST route
router.post('/', upload.single('image'), async (req, res) => {
    try {
        console.log('Raw request body:', req.body); // Debug log
        
        const productData = {
            title: req.body.title,
            description: cleanDescription(req.body.description),
            price: req.body.price ? parseFloat(req.body.price) : null,
            destination: req.body.destination,
            image: req.file ? req.file.filename : null
        }; 

        // Only parse these if they exist
        if (req.body.hotspots) {
            try {
                productData.hotspots = JSON.parse(req.body.hotspots);
            } catch (err) {
                return res.status(400).json({ error: 'Invalid hotspots JSON' });
            }
        }
        
        if (req.body.lines) {
            try {
                productData.lines = JSON.parse(req.body.lines);
            } catch (err) {
                return res.status(400).json({ error: 'Invalid lines JSON' });
            }
        }
        
        if (req.body.textBoxes) {
            try {
                productData.textBoxes = JSON.parse(req.body.textBoxes);
            } catch (err) {
                return res.status(400).json({ error: 'Invalid textBoxes JSON' });
            }
        }

        console.log('Processed product data:', productData); // Debug log

        const product = await Product.create(productData);
        res.status(201).json(addImageUrl(product, req));
    } catch (error) {
        console.error('Full error creating product:', {
            message: error.message,
            stack: error.stack,
            errors: error.errors
        });
        res.status(500).json({ 
            error: 'Failed to create product',
            details: error.errors ? error.errors.map(e => e.message) : error.message
        });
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

// Exact search endpoint
router.get('/search/exact', async (req, res) => {
    try {
        const { q: query } = req.query;
        if (!query || query.trim().length === 0) {
            return res.json({ results: [] });
        }

        console.log('Exact search for:', query);
        const searchTerm = query.trim();
        
        // MySQL-compatible case-insensitive search
        const results = await Product.findAll({
            where: sequelize.where(
                sequelize.fn('LOWER', sequelize.col('title')),
                'LIKE',
                `%${searchTerm.toLowerCase()}%`
            ),
            include: [{
                model: Part,
                as: 'parts',
                required: false,
                attributes: ['id', 'partName', 'partNumber', 'price', 'quantity']
            }],
            distinct: true,
            order: [['title', 'ASC']]
        });

        console.log(`Found ${results.length} exact matches`);
        
        // Add imageUrl to results
        const resultsWithUrl = results.map(p => addImageUrl(p, req));
        
        res.json({ results: resultsWithUrl });
    } catch (error) {
        console.error('Error in exact search:', error);
        res.status(500).json({ error: 'Search failed', results: [] });
    }
});

// Partial/fuzzy search endpoint
router.get('/search/partial', async (req, res) => {
    try {
        const { q: query } = req.query;
        if (!query || query.trim().length === 0) {
            return res.json({ results: [] });
        }

        console.log('Partial search for:', query);
        
        // Split query into individual terms
        const searchTerms = query.trim()
            .split(/\s+/)
            .filter(term => term.length > 1)
            .slice(0, 5); // Limit to 5 terms max
        
        if (searchTerms.length === 0) {
            return res.json({ results: [] });
        }

        // Build search conditions for products
        const productConditions = searchTerms.map(term => ({
            [Op.or]: [
                sequelize.where(
                    sequelize.fn('LOWER', sequelize.col('title')),
                    'LIKE',
                    `%${term.toLowerCase()}%`
                ),
                sequelize.where(
                    sequelize.fn('LOWER', sequelize.col('description')),
                    'LIKE',
                    `%${term.toLowerCase()}%`
                )
            ]
        }));

        // Build search conditions for parts
        const partConditions = searchTerms.map(term => ({
            [Op.or]: [
                sequelize.where(
                    sequelize.fn('LOWER', sequelize.col('partName')),
                    'LIKE',
                    `%${term.toLowerCase()}%`
                ),
                sequelize.where(
                    sequelize.fn('LOWER', sequelize.col('partNumber')),
                    'LIKE',
                    `%${term.toLowerCase()}%`
                )
            ]
        }));

        // First find products that match the terms
        const productResults = await Product.findAll({
            where: {
                [Op.and]: productConditions
            },
            include: [{
                model: Part,
                as: 'parts',
                required: false,
                attributes: ['id', 'partName', 'partNumber', 'price', 'quantity']
            }],
            distinct: true,
            limit: 20,
            order: [['title', 'ASC']]
        });

        // Then find parts that match the terms
        const partResults = await Part.findAll({
            where: {
                [Op.and]: partConditions
            },
            include: [{
                model: Product,
                as: 'product',
                required: false
            }],
            limit: 20
        });

        // Combine and format results
        const combinedResults = [
            ...productResults,
            ...partResults.map(p => ({
                ...p.toJSON(),
                type: 'standalone-part'
            }))
        ];

        console.log(`Found ${combinedResults.length} partial matches`);
        
        const resultsWithUrl = combinedResults.map(p => addImageUrl(p, req));
        res.json({ results: resultsWithUrl });
        
    } catch (error) {
        console.error('Error in partial search:', error);
        res.status(500).json({ error: 'Search failed', results: [] });
    }
});

// Keyword-based search endpoint
router.get('/search/keywords', async (req, res) => {
    try {
        const { keywords } = req.query;
        if (!keywords) {
            return res.json({ results: [] });
        }

        const keywordArray = keywords.split(',').filter(k => k.trim().length > 0);
        
        if (keywordArray.length === 0) {
            return res.json({ results: [] });
        }

        console.log('Keyword search for:', keywordArray);

        // Product conditions
        const productConditions = keywordArray.map(keyword => ({
            [Op.or]: [
                sequelize.where(
                    sequelize.fn('LOWER', sequelize.col('title')),
                    'LIKE',
                    `%${keyword.trim().toLowerCase()}%`
                ),
                sequelize.where(
                    sequelize.fn('LOWER', sequelize.col('description')),
                    'LIKE',
                    `%${keyword.trim().toLowerCase()}%`
                )
            ]
        }));

        // Part conditions
        const partConditions = keywordArray.map(keyword => ({
            [Op.or]: [
                sequelize.where(
                    sequelize.fn('LOWER', sequelize.col('partName')),
                    'LIKE',
                    `%${keyword.trim().toLowerCase()}%`
                ),
                sequelize.where(
                    sequelize.fn('LOWER', sequelize.col('partNumber')),
                    'LIKE',
                    `%${keyword.trim().toLowerCase()}%`
                )
            ]
        }));

        // Find matching products
        const productResults = await Product.findAll({
            where: {
                [Op.or]: productConditions
            },
            include: [{
                model: Part,
                as: 'parts',
                required: false,
                attributes: ['id', 'partName', 'partNumber', 'price', 'quantity']
            }],
            distinct: true,
            limit: 15,
            order: [['title', 'ASC']]
        });

        // Find matching parts
        const partResults = await Part.findAll({
            where: {
                [Op.or]: partConditions
            },
            include: [{
                model: Product,
                as: 'product',
                required: false
            }],
            limit: 15
        });

        // Combine results
        const combinedResults = [
            ...productResults,
            ...partResults.map(p => ({
                ...p.toJSON(),
                type: 'standalone-part'
            }))
        ];

        console.log(`Found ${combinedResults.length} keyword matches`);
        
        const resultsWithUrl = combinedResults.map(p => addImageUrl(p, req));
        res.json({ results: resultsWithUrl });
        
    } catch (error) {
        console.error('Error in keyword search:', error);
        res.status(500).json({ error: 'Search failed', results: [] });
    }
});

// Enhanced product search specifically for parts
router.get('/search/parts', async (req, res) => {
    try {
        const { q: query, productId } = req.query;
        
        let whereClause = {};
        
        if (productId) {
            whereClause.productId = productId;
        }
        
        if (query && query.trim().length > 0) {
            const searchTerm = query.trim();
            whereClause[Op.or] = [
                { partName: { [Op.iLike]: `%${searchTerm}%` } },
                { partNumber: { [Op.iLike]: `%${searchTerm}%` } }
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