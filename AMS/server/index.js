const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const db = require('./models'); // loads from models/index.js
const session = require('express-session');
const cookieParser = require('cookie-parser');
const authMiddleware = require('./middleware/auth');
const MySQLStore = require('express-mysql-session')(session);
require('dotenv').config();

const app = express();

const { WebsiteContent } = require('./models');

const sessionStore = new MySQLStore({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PWD,
  database: process.env.DB_NAME,
  createDatabaseTable: true,
  schema: {
    tableName: 'sessions',
    columnNames: {
      session_id: 'session_id',
      expires: 'expires',
      data: 'data'
    }
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback-secret',
  resave: false,
  saveUninitialized: false, // Changed from true
  cookie: {
    secure: false, // true in production
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  },
  store: sessionStore // For production
}));


// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Logger
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Mount routes
// In your main app.js/server.js file:

// ✅ NEW: Authentication routes
const authRouter = require('./routes/auth');
app.use('/api/auth', authRouter); // This mounts routes at /api/auth/*

const bedrockRoutes = require('./routes/bedrockRoutes');
app.use('/api/bedrock', bedrockRoutes);

const searchRouter = require('./routes/search');
app.use('/api/search', searchRouter);

const ordersRouter = require('./routes/orders');
app.use('/api/orders', ordersRouter);

const partsRouter = require('./routes/Part');
app.use('/api/parts', partsRouter);

const productRouter = require('./routes/Product');
app.use('/api/products', productRouter);

const dataRouter = require('./routes/data');
app.use('/api', dataRouter);

const reviewsSecureRouter = require('./routes/reviews-secure')(db.sequelize);
app.use('/api/reviews', reviewsSecureRouter);

// ✅ NEW: User account routes
const accountsRouter = require('./routes/accounts');
app.use('/api/accounts', accountsRouter);


// cart
app.use('/api/cart', require('./routes/cart'));

// desription
const descriptionRoutes = require('./routes/description');
app.use('/api/description', descriptionRoutes);

// Dashboard routes
const dashboardRouter = require('./routes/dashboard');
app.use('/api/dashboard', dashboardRouter);

// website-content
const websiteContentRouter = require('./routes/website-content');
const Product = require('./models/Product');
app.use('/api/website-content', websiteContentRouter);

async function initializeDefaultContent() {
  const defaults = [
    {
      page: 'home',
      title: 'Where Quality Parts Meet Outstanding Service.',
      subtitle: '',
      description: 'Your trusted partner for quality automotive parts and accessories.',
      featuredText: 'Welcome to AMS',
      aboutText: 'AMS has been serving customers with top-quality automotive parts for years. We pride ourselves on offering a wide range of parts for multiple brands while providing excellent customer service.',
      missionText: '',
      contact: '',
    },
    {
      page: 'about',
      title: 'About AMS',
      subtitle: '',
      description: '',
      featuredText: '',
      aboutText: 'At Auto Machinery Singapore, we believe in keeping vehicles running at their best with reliable, high-performance parts. Our commitment to quality, affordability, and customer service has made us a trusted name in Singapores automotive parts industry.',
      missionText: 'Our mission is to be Singapores go-to source for reliable, competitively priced automotive parts. Whether you are performing routine maintenance or a complete overhaul, we are committed to delivering the right parts at the right time without compromising on quality.',
      contact: '',
    },
    {
      page: 'contact',
      title: '',
      subtitle: '',
      description: '',
      featuredText: '',
      aboutText: '',
      missionText: '',
      contact: '',
    },
  ];

  for (const entry of defaults) {
    const existing = await WebsiteContent.findOne({ where: { page: entry.page } });
    if (!existing) {
      await WebsiteContent.create(entry);
      console.log(`✅ Default content inserted for "${entry.page}" page.`);
    } else {
      console.log(`ℹ️ Content for "${entry.page}" page already exists.`);
    }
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
db.sequelize.sync()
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
