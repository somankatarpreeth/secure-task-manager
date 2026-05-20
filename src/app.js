const express = require('express');
const cors = require('cors');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./utils/swagger');
const routes = require('./routes');
const errorHandler = require('./middleware/error.middleware');
const logger = require('./utils/logger');

const app = express();

// Enable Cross-Origin Resource Sharing
app.use(cors());

// Parse incoming application/json requests
app.use(express.json());

// Parse incoming application/x-www-form-urlencoded requests
app.use(express.urlencoded({ extended: true }));

// Custom middleware: Structured HTTP request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logMsg = `${req.method} ${req.originalUrl} - Status ${res.statusCode} - ${duration}ms`;
    if (res.statusCode >= 400) {
      logger.warn(logMsg);
    } else {
      logger.success(logMsg);
    }
  });
  next();
});

// Serve frontend client static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

// Mount Swagger API documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Mount aggregated version 1 API endpoints
app.use('/api/v1', routes);

// Fallback to serve index.html for Single Page Application routes (SPA client-side router)
app.get('*', (req, res, next) => {
  // If request is looking for an API route that wasn't found, pass to error handler
  if (req.url.startsWith('/api')) {
    return res.status(404).json({
      success: false,
      error: `API Route not found: [${req.method}] ${req.url}`
    });
  }
  // Otherwise, serve SPA index.html
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Register central global error handler
app.use(errorHandler);

module.exports = app;
