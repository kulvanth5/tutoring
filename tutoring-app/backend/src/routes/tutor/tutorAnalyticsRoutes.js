const TutorAnalyticsController = require('../../controllers/tutor/tutorAnalyticsController');
const { authenticate } = require('../../middleware/auth-fastify');

// Tutor analytics routes
const tutorAnalyticsRoutes = async (fastify, options) => {
  // Get analytics summary
  fastify.get('/analytics/summary', {
    preHandler: [authenticate]
  }, TutorAnalyticsController.getSummary);

  // Get analytics by subject
  fastify.get('/analytics/subjects', {
    preHandler: [authenticate]
  }, TutorAnalyticsController.getBySubject);

  // Get earnings breakdown
  fastify.get('/analytics/earnings', {
    preHandler: [authenticate],
    schema: {
      querystring: {
        type: 'object',
        properties: {
          groupBy: { type: 'string', enum: ['subject', 'student', 'month'], default: 'subject' },
          startDate: { type: 'string', format: 'date' },
          endDate: { type: 'string', format: 'date' },
        }
      }
    }
  }, TutorAnalyticsController.getEarningsBreakdown);

  // Get student feedback analytics
  fastify.get('/analytics/feedback', {
    preHandler: [authenticate],
    schema: {
      querystring: {
        type: 'object',
        properties: {
          subject: { type: 'string' },
          limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
        }
      }
    }
  }, TutorAnalyticsController.getFeedbackAnalytics);
};

module.exports = tutorAnalyticsRoutes;

