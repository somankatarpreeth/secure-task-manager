require('dotenv').config();
const app = require('./app');
const db = require('./config/db');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  try {
    // 1. Initialize custom database driver
    logger.info('Initializing transactional database engine...');
    await db.initialize();

    // 2. Open server listener
    app.listen(PORT, () => {
      logger.success(`====================================================`);
      logger.success(`  SYNCTASK SECURITY MANAGER BOOTED SUCCESSFULLY!    `);
      logger.success(`  Environment: ${process.env.NODE_ENV || 'development'} `);
      logger.success(`  Port Number: ${PORT}                               `);
      logger.success(`  Swagger Docs: http://localhost:${PORT}/api-docs    `);
      logger.success(`  Web Client:   http://localhost:${PORT}             `);
      logger.success(`====================================================`);
    });
  } catch (error) {
    logger.error('Failed to start server bootstrap sequence:', error);
    process.exit(1);
  }
}

// Fire launch sequence
bootstrap();
