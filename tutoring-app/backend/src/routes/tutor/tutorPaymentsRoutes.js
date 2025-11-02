const TutorPaymentsController = require('../../controllers/tutor/tutorPaymentsController');
const { authenticate } = require('../../middleware/auth-fastify');

// Tutor payments routes
const tutorPaymentsRoutes = async (fastify, options) => {
  // Get all payments for tutor
  fastify.get('/payments', {
    preHandler: [authenticate],
    schema: {
      querystring: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['pending', 'completed', 'failed', 'refunded'] },
          limit: { type: 'integer', minimum: 1, maximum: 100, default: 50 },
          offset: { type: 'integer', minimum: 0, default: 0 },
        }
      }
    }
  }, TutorPaymentsController.getPayments);

  // Get single payment
  fastify.get('/payments/:paymentId', {
    preHandler: [authenticate],
    schema: {
      params: {
        type: 'object',
        required: ['paymentId'],
        properties: {
          paymentId: { type: 'string', format: 'uuid' }
        }
      }
    }
  }, TutorPaymentsController.getPaymentById);

  // Get earnings summary
  fastify.get('/payments/earnings/summary', {
    preHandler: [authenticate],
    schema: {
      querystring: {
        type: 'object',
        properties: {
          startDate: { type: 'string', format: 'date' },
          endDate: { type: 'string', format: 'date' },
        }
      }
    }
  }, TutorPaymentsController.getEarningsSummary);
};

module.exports = tutorPaymentsRoutes;

