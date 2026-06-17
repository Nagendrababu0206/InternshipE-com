const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { setUseMongoDB } = require('./data');
const store = require('./store');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Serve static frontend files
app.use(express.static(path.join(__dirname, '..', 'public')));

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Start server
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/thiranex_ecommerce';

async function startServer() {
  // Try to connect to MongoDB
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    setUseMongoDB(true);
  } catch (err) {
    console.log('MongoDB connection failed:', err.message);
    console.log('Falling back to in-memory data store');
    setUseMongoDB(false);
  }

  app.listen(PORT, () => {
    console.log(`\n=========================================`);
    console.log(`  Thiranex E-Commerce Server`);
    console.log(`  URL: http://localhost:${PORT}`);
    console.log(`  API: http://localhost:${PORT}/api`);
    console.log(`=========================================`);
    console.log(`\nTest Accounts:`);
    console.log(`  Admin: admin@thiranex.com / admin123`);
    console.log(`  User:  user@test.com / user123`);
    console.log(`\nServer is ready!`);
  });
}

startServer();