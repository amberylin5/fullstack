const express = require('express');
const cors = require('cors');
const db = require('./models'); // loads from models/index.js
require('dotenv').config();

const app = express();

const { WebsiteContent } = require('./models');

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

// website-content
const websiteContentRouter = require('./routes/website-content');
app.use('/api/website-content', websiteContentRouter);

async function initializeDefaultContent() {
  const existing = await WebsiteContent.findByPk(1);
  if (!existing) {
    await WebsiteContent.create({
      id: 1,
      title: 'Where Quality Parts Meet Outstanding Service.',
      subtitle: '',
      description: 'Your trusted partner for quality automotive parts and accessories.',
      featuredText: 'Welcome to AMS',
      aboutText: 'AMS has been serving customers with top-quality automotive parts for years. We pride ourselves on offering a wide range of parts for multiple brands while providing excellent customer service.'
    });
    console.log('✅ Default website content inserted.');
  } else {
    console.log('ℹ️ Default website content already exists.');
  }
}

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
      initializeDefaultContent();
      app.listen(port, () => {
          console.log(`Server running on http://localhost:${port}`);
      });
  })
  .catch(err => {
      console.error('Failed to connect to DB:', err);
  });
