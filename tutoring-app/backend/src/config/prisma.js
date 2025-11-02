const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

// Single shared Prisma client for entire app
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  errorFormat: 'pretty',
});

// Connect once at startup
prisma.$connect()
  .then(() => console.log('✅ Connected to database via Prisma'))
  .catch((error) => console.error('❌ Database connection error:', error));

module.exports = { prisma };

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

module.exports = {
  prisma,
  // For compatibility with existing code
  query: async (text, params) => {
    console.log('⚠️  Using Prisma client - raw SQL queries may need to be converted to Prisma queries');
    throw new Error('Raw SQL queries not supported with Prisma client. Use Prisma query builder instead.');
  },
  pool: prisma, // For compatibility with existing code
};
