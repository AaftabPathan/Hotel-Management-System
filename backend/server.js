const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const db = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Global Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Static uploads folder for room/receipt images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/rooms', require('./routes/roomRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/staff', require('./routes/staffRoutes'));
app.use('/api/housekeeping', require('./routes/housekeepingRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/discounts', require('./routes/discountRoutes'));

// Welcome route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the Hotel Management System API',
    status: 'Running',
    version: '1.0.0'
  });
});

// 404 Route handler
app.use((req, res, next) => {
  const err = new Error('Not Found');
  err.statusCode = 404;
  next(err);
});

// Global Error Handler
app.use(errorHandler);

// Boot server
async function startServer() {
  try {
    // 1. Initialize database and schemas
    await db.initializeDatabase();
    
    // 2. Listen to port
    app.listen(PORT, () => {
      console.log(`Express server successfully running on port ${PORT}`);
      console.log(`API documentation available at http://localhost:${PORT}/api/auth/profile (requires token)`);
    });
  } catch (err) {
    console.error('Fatal error starting express server:', err.message);
    process.exit(1);
  }
}

startServer();
