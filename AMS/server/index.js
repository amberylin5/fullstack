const express = require('express');
const multer = require('multer');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

// Create uploads directory if it doesn't exist
const fs = require('fs');
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

// API endpoint for adding a product
app.post('/api/products', upload.single('image'), (req, res) => {
    const { title, description } = req.body;
    const imagePath = req.file ? req.file.path : null;

    // Here you would typically save to a database
    console.log('New product:', { title, description, imagePath });

    res.status(201).json({
        message: 'Product added successfully',
        product: { title, description, imagePath }
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});