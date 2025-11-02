const TutorPaymentsService = require('../../services/tutor/TutorPaymentsService');

const service = new TutorPaymentsService();

const tutorPaymentsController = {
  // Get all payments
  async getPayments(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const { status, limit = 50, offset = 0 } = request.query;

      const payments = await service.getPayments(tutorId, { status, limit: parseInt(limit), offset: parseInt(offset) });

      console.log(`[Payments] Returning ${payments.length} payments for tutor ${tutorId}`);
      const responseData = {
        success: true,
        data: payments || [],
        message: `Found ${payments.length} payments`
      };
      console.log(`[Payments] Response data size: ${JSON.stringify(responseData).length} bytes`);

      return reply
        .code(200)
        .type('application/json')
        .send(responseData);
    } catch (error) {
      console.error('Get payments error:', error);
      console.error('Error stack:', error.stack);
      const errorResponse = {
        success: false,
        message: 'Failed to get payments',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      };
      return reply
        .code(500)
        .type('application/json')
        .send(errorResponse);
    }
  },

  // Get single payment
  async getPaymentById(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const { paymentId } = request.params;

      const payment = await service.getPaymentById(paymentId, tutorId);

      if (!payment) {
        return reply.status(404).send({
          success: false,
          message: 'Payment not found'
        });
      }

      reply.send({
        success: true,
        data: payment,
      });
    } catch (error) {
      console.error('Get payment by id error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get payment',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },

  // Get earnings summary
  async getEarningsSummary(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const { startDate, endDate } = request.query;

      const summary = await service.getEarningsSummary(tutorId, { startDate, endDate });

      reply.send({
        success: true,
        data: summary,
      });
    } catch (error) {
      console.error('Get earnings summary error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get earnings summary',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },
};

module.exports = tutorPaymentsController;

