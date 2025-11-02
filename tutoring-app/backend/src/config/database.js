// Deprecated: use src/config/prisma.js for a single Prisma client.
module.exports = {};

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

// Export Prisma client as the main database interface
module.exports = {
  prisma,
  // Legacy compatibility methods (will be removed)
  query: async (text, params) => {
    console.log('⚠️  Raw SQL queries are deprecated. Use Prisma ORM methods instead.');
    throw new Error('Raw SQL queries not supported. Use Prisma ORM methods.');
  },
  pool: prisma,
  supabase: null, // Deprecated
};
