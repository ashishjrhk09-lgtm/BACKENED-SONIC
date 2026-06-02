const { AppError } = require('../utils/AppError');

function notFound(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';
  const response = {
    success: false,
    error: statusCode === 500 && isProduction ? 'Internal server error' : error.message
  };

  if (error.details && !isProduction) {
    response.details = error.details;
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json(response);
}

module.exports = {
  errorHandler,
  notFound
};
