require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
  accessTokenExpiry: '15m',
  refreshTokenExpiry: '7d',
  razorpayKeyId: process.env.RAZORPAY_KEY,
  razorpayKeySecret: process.env.RAZORPAY_SECRET,
  nodeEnv: process.env.NODE_ENV || 'development',
};
