/**
 * Centralized global error handling middleware
 */
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'An unexpected server error occurred.';
  
  // Custom log formatting
  console.error(`[ERROR] [${req.method}] ${req.url} - Status ${statusCode} - ${message}`);
  if (process.env.NODE_ENV !== 'production' && statusCode === 500 && err.stack) {
    console.error(err.stack);
  }

  // Format standard API error structure
  const errorResponse = {
    success: false,
    error: message
  };

  // Add stack traces only in non-production environments
  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    errorResponse.stack = err.stack;
  }

  res.status(statusCode).json(errorResponse);
};

module.exports = errorHandler;
