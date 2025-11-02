const studentAnalyticsController = require('../../controllers/student/studentAnalyticsController');
const { authenticate } = require('../../middleware/auth-fastify');

// Student analytics routes
const studentAnalyticsRoutes = async (fastify, options) => {
  // Get analytics summary
  fastify.get('/analytics/summary', {
    preHandler: [authenticate]
  }, studentAnalyticsController.getSummary);

  // Get analytics by subject
  fastify.get('/analytics/subjects', {
    preHandler: [authenticate]
  }, studentAnalyticsController.getBySubject);

  // Get spending breakdown
  fastify.get('/analytics/spending', {
    preHandler: [authenticate],
    schema: {
      querystring: {
        type: 'object',
        properties: {
          groupBy: { type: 'string', enum: ['subject', 'tutor', 'month'], default: 'subject' },
          startDate: { type: 'string', format: 'date' },
          endDate: { type: 'string', format: 'date' },
        }
      }
    }
  }, studentAnalyticsController.getSpendingBreakdown);
};

module.exports = studentAnalyticsRoutes;

