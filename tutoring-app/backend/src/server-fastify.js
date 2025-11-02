require('dotenv').config();
const { fastify, registerPlugins, registerRoutes } = require('./app-fastify');
const config = require('./config/environment');
// Initialize Prisma singleton (side-effect connects once)
require('./config/prisma');

// Start server
const start = async () => {
  try {
    // Register plugins
    await registerPlugins();
    
    // Register routes
    await registerRoutes();
    
    // Start the server
    const PORT = config.PORT;
    await fastify.listen({ port: PORT, host: '0.0.0.0' });
    
    console.log(`🚀 Tutoring App API server running on port ${PORT}`);
    console.log(`📊 Environment: ${config.NODE_ENV}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/health`);
    
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

// Graceful shutdown
const gracefulShutdown = async (signal) => {
  console.log(`${signal} received. Shutting down gracefully...`);
  try {
    await fastify.close();
    console.log('Server closed');
    process.exit(0);
  } catch (err) {
    console.error('Error during shutdown:', err);
    process.exit(1);
  }
};

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the server
start();
