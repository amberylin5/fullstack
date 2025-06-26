const express = require('express');
const cors = require('cors');
const db = require('./models'); // loads from models/index.js
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Logger
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// Mount routes
const dataRouter = require('./routes/data');
app.use('/api', dataRouter);

const reviewsSecureRouter = require('./routes/reviews-secure')(db.sequelize);
app.use('/api/reviews', reviewsSecureRouter);

// ✅ NEW: User account routes
const accountsRouter = require('./routes/accounts');
app.use('/api/accounts', accountsRouter);

// Root
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to the learning space (with DB)' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Start server after DB is ready
const port = process.env.APP_PORT || 3001;
db.sequelize.sync({ alter: true })
  .then(() => {
      console.log('Database synced!');
      app.listen(port, () => {
          console.log(`Server running on http://localhost:${port}`);
      });
  })
  .catch(err => {
      console.error('Failed to connect to DB:', err);
  });
