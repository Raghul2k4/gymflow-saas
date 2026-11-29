const mongoose = require('mongoose');
const config = require('./config');
const app = require('./app');

const PORT = config.port;

mongoose
  .connect(config.mongoUri)
  .then(() => {
    console.log('Connected to MongoDB');

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${config.nodeEnv}`);
    });

    process.on('SIGTERM', () => {
      console.log('SIGTERM received, shutting down gracefully...');
      server.close(() => {
        console.log('Process terminated');
        mongoose.connection.close();
        process.exit(0);
      });
    });

    process.on('unhandledRejection', (err) => {
      console.log('Unhandled Rejection:', err);
      server.close(() => {
        mongoose.connection.close();
        process.exit(1);
      });
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
