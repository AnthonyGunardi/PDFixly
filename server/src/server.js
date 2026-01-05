const app = require('./app');
const logger = require('./utils/logger');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    logger.info('Database connected.');

    const server = app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });

    server.on('error', (err) => {
      logger.error('Server startup error', { error: err.message, stack: err.stack });
    });

    // Handle generic error
    process.on('unhandledRejection', (err) => {
      logger.error('Unhandled rejection', { error: err.name, message: err.message, stack: err.stack });
      server.close(() => {
        process.exit(1);
      });
    });
  } catch (error) {
    logger.error('Unable to connect to the database:', error);
    process.exit(1);
  }
};

startServer();
