const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Import your Product model
const { Product } = require('../models');

// Create uploads directory if it doesn't exist (in AMS root)
const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('Created uploads directory at:', uploadsDir);
}

// Debug: Log the actual path being used
console.log('Uploads directory resolved to:', uploadsDir);
console.log('Directory exists:', fs.existsSync(uploadsDir));

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: function (req, file, cb) {
        // Accept images only
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'));
        }
    }
});

// GET route to check for duplicate titles
router.get('/check-title', async (req, res) => {
    try {
        const { title } = req.query;
        
        if (!title) {
            return res.status(400).json({ error: 'Title parameter is required' });
        }

        const existingProduct = await Product.findOne({
            where: { title: title }
        });

        res.json({ isDuplicate: !!existingProduct });
    } catch (error) {
        console.error('Error checking duplicate title:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST route to create a new product
router.post('/', upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'colourImage0', maxCount: 1 },
    { name: 'colourImage1', maxCount: 1 },
    { name: 'colourImage2', maxCount: 1 },
    { name: 'colourImage3', maxCount: 1 },
    { name: 'colourImage4', maxCount: 1 }
]), async (req, res) => {
    try {
        console.log('Creating new product...');
        console.log('Request body:', req.body);
        console.log('Request files:', req.files);

        const {
            title,
            destination,
            hotspots,
            lines,
            textBoxes,
            displacement,
            year,
            modelCode,
            colors
        } = req.body;

        // Validate required fields
        if (!title || !destination) {
            return res.status(400).json({ 
                error: 'Missing required fields',
                message: 'Title and destination are required' 
            });
        }

        // Parse JSON strings
        let parsedHotspots = [];
        let parsedLines = [];
        let parsedTextBoxes = [];
        let parsedColors = [];

        try {
            if (hotspots) parsedHotspots = JSON.parse(hotspots);
            if (lines) parsedLines = JSON.parse(lines);
            if (textBoxes) parsedTextBoxes = JSON.parse(textBoxes);
            if (colors) parsedColors = JSON.parse(colors);
        } catch (parseError) {
            console.error('Error parsing JSON fields:', parseError);
            return res.status(400).json({ 
                error: 'Invalid JSON in request fields',
                message: parseError.message 
            });
        }

        // Handle main image
        let imagePath = null;
        if (req.files && req.files.image && req.files.image[0]) {
            imagePath = req.files.image[0].filename;
        }

        // Handle color images
        const colorImages = [];
        if (req.files) {
            for (let i = 0; i < 5; i++) {
                const fieldName = `colourImage${i}`;
                if (req.files[fieldName] && req.files[fieldName][0]) {
                    colorImages[i] = req.files[fieldName][0].filename;
                }
            }
        }

        // Create product data object
        const productData = {
            title,
            destination,
            hotspots: JSON.stringify(parsedHotspots),
            lines: JSON.stringify(parsedLines),
            textBoxes: JSON.stringify(parsedTextBoxes),
            imagePath,
            colorImages: JSON.stringify(colorImages)
        };

        // Add additional fields for Country destination
        if (destination === 'Country') {
            productData.displacement = displacement || '';
            productData.year = year || '';
            productData.modelCode = modelCode || '';
            productData.colors = JSON.stringify(parsedColors);
        }

        // Create the product in database
        const newProduct = await Product.create(productData);

        console.log('Product created successfully:', newProduct.id);

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: {
                id: newProduct.id,
                title: newProduct.title,
                destination: newProduct.destination
            }
        });

    } catch (error) {
        console.error('Error creating product:', error);
        
        // Clean up uploaded files if database save failed
        if (req.files) {
            Object.values(req.files).flat().forEach(file => {
                fs.unlink(file.path, (err) => {
                    if (err) console.error('Error deleting file:', err);
                });
            });
        }

        res.status(500).json({
            error: 'Internal server error',
            message: error.message,
            details: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

// GET route to fetch all products
router.get('/', async (req, res) => {
    try {
        const products = await Product.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.json(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET route to fetch a single product by ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const product = await Product.findByPk(id);
        
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        res.json(product);
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;