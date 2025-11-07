const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config({ path: './config.env' });

const app = express();
const PORT = process.env.PORT || 8080;

// Import database connection
const { sequelize } = require('./config/database');
const { seedDatabase } = require('./seeders/seed');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const bookingRoutes = require('./routes/bookings');
const employeeRoutes = require('./routes/employees');
const incidentRoutes = require('./routes/incidents');
const adminRoutes = require('./routes/admin');
const serviceRoutes = require('./routes/services');
const digitalIdRoutes = require('./routes/digitalId');
const locationRoutes = require('./routes/location');
const panicAlertRoutes = require('./routes/panicAlerts');
const geoFencingRoutes = require('./routes/geoFencing');
const anomalyDetectionRoutes = require('./routes/anomalyDetection');
const iotRoutes = require('./routes/iot');

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'SafeTrip Guardian API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/digital-id', digitalIdRoutes);
app.use('/api/location', locationRoutes);
app.use('/api/panic-alerts', panicAlertRoutes);
app.use('/api/geo-fencing', geoFencingRoutes);
app.use('/api/anomaly-detection', anomalyDetectionRoutes);
app.use('/api/iot', iotRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    status: 'error',
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found'
  });
});

// Database connection and server start
const startServer = async () => {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully');
    
    // Sync database models
    await sequelize.sync({ alter: true });
    console.log('✅ Database models synchronized');
    
    // Seed database with initial data
    await seedDatabase();
    
    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 SafeTrip Guardian API server running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

startServer();
