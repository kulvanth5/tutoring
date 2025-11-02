const studentPaymentsController = require('../../controllers/student/studentPaymentsController');
const { authenticate } = require('../../middleware/auth-fastify');

// Student payments routes
const studentPaymentsRoutes = async (fastify, options) => {
  // Get all payments for student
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
  }, studentPaymentsController.getPayments);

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
  }, studentPaymentsController.getPaymentById);

  // Get spending summary
  fastify.get('/payments/spending/summary', {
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
  }, studentPaymentsController.getSpendingSummary);
};

module.exports = studentPaymentsRoutes;

