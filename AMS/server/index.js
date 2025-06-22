const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const db = require('./models'); // Import database models
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from React app
app.use(express.static(path.join(__dirname, '../client/build')));

// Configure multer for file uploads
const multer = require('multer');
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// API routes
const dataRouter = require('./data');
app.use('/api/data', dataRouter);

// Handle React routing, return all requests to React app
// app.get('*', (req, res) => {
//     res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
// });

// Initialize database connection and start server
// Only one app.listen

db.sequelize.sync({ alter: true })
    .then(() => {
        console.log('Database synced!');
        let port = process.env.APP_PORT;
        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });
    })
    .catch(err => {
        console.error(err);
    });