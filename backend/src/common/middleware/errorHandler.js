const AppError = require('../utils/AppError');
const config = require('../../config');

const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.message = err.message || 'Internal Server Error';

  console.error(`[Error] ${err.statusCode} - ${err.message}`);
  if (err.stack) {
    console.error(`[Error Stack] ${err.stack}`);
  }

  if (config.nodeEnv === 'development') {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors,
      stack: err.stack,
    });
  }

  let message = err.message;
  let statusCode = err.statusCode;

  if (err.name === 'CastError') {
    message = 'Resource not found';
    statusCode = 404;
  }

  if (err.code === 11000) {
    message = 'Duplicate field value entered';
    statusCode = 400;
  }

  if (err.name === 'ValidationError') {
    message = Object.values(err.errors).map(e => e.message).join(', ');
    statusCode = 400;
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors,
  });
};

module.exports = errorHandler;
