const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ storage });

const createProduct = async (req, res) => {
    try {
        // Check for duplicate title
        const [existing] = await pool.query(
            'SELECT id FROM products WHERE title = ?',
            [req.body.title]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                message: 'A product with this title already exists!'
            });
        }

        // Start transaction
        const connection = await pool.getConnection();
        await connection.beginTransaction();

        try {
            // Insert product basic info
            const [result] = await connection.query(
                `INSERT INTO products 
                (title, destination, displacement, year, model_code, color_code, image_path) 
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    req.body.title,
                    req.body.destination,
                    req.body.displacement || null,
                    req.body.year || null,
                    req.body.modelCode || null,
                    req.body.colorCode || null,
                    req.file ? `/uploads/${req.file.filename}` : null
                ]
            );

            const productId = result.insertId;

            // Handle color images for Country destination
            if (req.body.destination === 'Country' && req.files) {
                const colorImages = [];

                // Process each color image
                for (let i = 0; i < req.files.length; i++) {
                    if (req.files[i].fieldname.startsWith('colourImage')) {
                        const colorIndex = parseInt(req.files[i].fieldname.replace('colourImage', ''));
                        const colorValue = req.body.colors ? JSON.parse(req.body.colors)[colorIndex] : '';

                        colorImages.push({
                            product_id: productId,
                            color: colorValue,
                            image_path: `/uploads/${req.files[i].filename}`,
                            is_main: colorIndex === 0
                        });
                    }
                }

                // Insert color images
                if (colorImages.length > 0) {
                    await connection.query(
                        `INSERT INTO product_colors 
                        (product_id, color, image_path, is_main) 
                        VALUES ?`,
                        [colorImages.map(img => [
                            img.product_id,
                            img.color,
                            img.image_path,
                            img.is_main
                        ])]
                    );
                }
            }

            // Handle hotspots, lines, and textboxes for Parts Category
            if (req.body.destination.startsWith('Parts Category')) {
                if (req.body.hotspots) {
                    const hotspots = JSON.parse(req.body.hotspots).map(hotspot => ({
                        product_id: productId,
                        number: hotspot.number,
                        part_name: hotspot.partName,
                        part_number: hotspot.partNumber,
                        price: hotspot.price,
                        quantity: hotspot.quantity,
                        x_position: hotspot.x,
                        y_position: hotspot.y
                    }));

                    await connection.query(
                        `INSERT INTO product_hotspots 
                        (product_id, number, part_name, part_number, price, quantity, x_position, y_position) 
                        VALUES ?`,
                        [hotspots.map(h => [
                            h.product_id, h.number, h.part_name, h.part_number,
                            h.price, h.quantity, h.x_position, h.y_position
                        ])]
                    );
                }

                if (req.body.lines) {
                    const lines = JSON.parse(req.body.lines).map(line => ({
                        product_id: productId,
                        start_x: line.startX,
                        start_y: line.startY,
                        end_x: line.endX,
                        end_y: line.endY,
                        color: line.color
                    }));

                    await connection.query(
                        `INSERT INTO product_lines 
                        (product_id, start_x, start_y, end_x, end_y, color) 
                        VALUES ?`,
                        [lines.map(l => [
                            l.product_id, l.start_x, l.start_y, l.end_x, l.end_y, l.color
                        ])]
                    );
                }

                if (req.body.textBoxes) {
                    const textBoxes = JSON.parse(req.body.textBoxes).map(textBox => ({
                        product_id: productId,
                        hotspot_number: textBox.hotspotNumber,
                        part_name: textBox.partName,
                        part_number: textBox.partNumber,
                        price: textBox.price,
                        quantity: textBox.quantity,
                        x_position: textBox.x,
                        y_position: textBox.y
                    }));

                    await connection.query(
                        `INSERT INTO product_textboxes 
                        (product_id, hotspot_number, part_name, part_number, price, quantity, x_position, y_position) 
                        VALUES ?`,
                        [textBoxes.map(t => [
                            t.product_id, t.hotspot_number, t.part_name, t.part_number,
                            t.price, t.quantity, t.x_position, t.y_position
                        ])]
                    );
                }
            }

            await connection.commit();
            connection.release();

            res.status(201).json({
                message: 'Product added successfully!',
                productId
            });
        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }
    } catch (error) {
        console.error('Error adding product:', error);
        res.status(500).json({
            message: error.message || 'Error adding product'
        });
    }
};

const getProducts = async (req, res) => {
    try {
        // For checking duplicate titles
        if (req.query.title) {
            const [rows] = await pool.query(
                'SELECT id FROM products WHERE title = ?',
                [req.query.title]
            );
            return res.json({ exists: rows.length > 0 });
        }

        // For customer-side product listing
        let query = `
            SELECT p.*, 
                   pc.color, pc.image_path as color_image, pc.is_main
            FROM products p
            LEFT JOIN product_colors pc ON p.id = pc.product_id
            WHERE 1=1
        `;
        const params = [];

        // Add filters based on query parameters
        if (req.query.destination) {
            query += ' AND p.destination = ?';
            params.push(req.query.destination);
        }

        if (req.query.displacement) {
            query += ' AND p.displacement = ?';
            params.push(req.query.displacement);
        }

        if (req.query.year) {
            query += ' AND p.year = ?';
            params.push(req.query.year);
        }

        if (req.query.model) {
            query += ' AND p.model_code LIKE ?';
            params.push(`%${req.query.model}%`);
        }

        const [products] = await pool.query(query, params);

        // Group color images for each product
        const groupedProducts = products.reduce((acc, product) => {
            const existing = acc.find(p => p.id === product.id);

            if (existing) {
                if (product.color_image) {
                    existing.colors = existing.colors || [];
                    existing.colors.push({
                        color: product.color,
                        image_path: product.color_image,
                        is_main: product.is_main
                    });
                }
            } else {
                const newProduct = {
                    ...product,
                    colors: product.color_image ? [{
                        color: product.color,
                        image_path: product.color_image,
                        is_main: product.is_main
                    }] : []
                };
                delete newProduct.color;
                delete newProduct.color_image;
                delete newProduct.is_main;
                acc.push(newProduct);
            }

            return acc;
        }, []);

        res.json(groupedProducts);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ message: 'Error fetching products' });
    }
};

const getProductDetails = async (req, res) => {
    try {
        const productId = req.params.id;

        // Get basic product info
        const [products] = await pool.query(
            'SELECT * FROM products WHERE id = ?',
            [productId]
        );

        if (products.length === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        const product = products[0];

        // Get color images if it's a Country destination product
        if (product.destination === 'Country') {
            const [colors] = await pool.query(
                'SELECT * FROM product_colors WHERE product_id = ?',
                [productId]
            );
            product.colors = colors;
        }

        // Get hotspots, lines, and textboxes if it's a Parts Category product
        if (product.destination.startsWith('Parts Category')) {
            const [hotspots] = await pool.query(
                'SELECT * FROM product_hotspots WHERE product_id = ?',
                [productId]
            );

            const [lines] = await pool.query(
                'SELECT * FROM product_lines WHERE product_id = ?',
                [productId]
            );

            const [textBoxes] = await pool.query(
                'SELECT * FROM product_textboxes WHERE product_id = ?',
                [productId]
            );

            product.hotspots = hotspots;
            product.lines = lines;
            product.textBoxes = textBoxes;
        }

        res.json(product);
    } catch (error) {
        console.error('Error fetching product details:', error);
        res.status(500).json({ message: 'Error fetching product details' });
    }
};

const express = require('express');
const router = express.Router();

// For file uploads (combine single image and multiple color images)
const uploadFields = [
    { name: 'image', maxCount: 1 },
    { name: 'colourImage0', maxCount: 1 },
    { name: 'colourImage1', maxCount: 1 },
    { name: 'colourImage2', maxCount: 1 }
];

router.post('/', upload.fields(uploadFields), createProduct);
router.get('/', getProducts);
router.get('/check-title', getProducts); // Reuses same function with query param
router.get('/:id', getProductDetails);

module.exports = router;