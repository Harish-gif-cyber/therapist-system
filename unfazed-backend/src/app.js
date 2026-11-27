const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const therapistRoutes = require('./routes/therapistRoutes');
const clientRoutes = require('./routes/clientRoutes');
const schedulingRoutes = require('./routes/schedulingRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const noteRoutes = require('./routes/noteRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();

// Global Middlewares
app.use(cors({
  origin: '*', // Allow frontend client connections
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static directory for generated invoices and file uploads
app.use('/invoices', express.static(path.join(__dirname, '../uploads/invoices')));

// Serve Frontend Static Assets if available in backend public directory or sibling dist
const publicPath = path.join(__dirname, '../public');
const siblingDistPath = path.join(__dirname, '../../unfazed-frontend/dist');
const staticDir = fs.existsSync(publicPath) && fs.existsSync(path.join(publicPath, 'index.html'))
  ? publicPath
  : fs.existsSync(siblingDistPath) && fs.existsSync(path.join(siblingDistPath, 'index.html'))
  ? siblingDistPath
  : null;

if (staticDir) {
  console.log(`[Frontend] Serving static frontend from: ${staticDir}`);
  app.use(express.static(staticDir));
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'Unfazed SaaS Backend API',
    uptime: process.uptime(),
  });
});

// API Routes Mounting
app.use('/api/auth', authRoutes);
app.use('/api/therapists', therapistRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/scheduling', schedulingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/analytics', analyticsRoutes);

// If static frontend is available, route all non-API requests to index.html (SPA client-side routing)
if (staticDir) {
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/invoices')) {
      return next();
    }
    res.sendFile(path.join(staticDir, 'index.html'));
  });
} else {
  // Helpful friendly message instead of "Cannot GET /"
  app.get('/', (req, res) => {
    res.json({
      status: 'online',
      message: 'Unfazed Backend API is live and operational.',
      healthCheck: '/api/health',
      samplePublicDoctorProfile: '/api/therapists/public/dr-sharma',
      instructions: 'Please visit your deployed Frontend Static Site URL to view the UI.',
    });
  });
}

// 404 Handler for undefined API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API Route ${req.originalUrl} not found.`,
  });
});

// Centralized Error Handler
app.use(errorHandler);

module.exports = app;
