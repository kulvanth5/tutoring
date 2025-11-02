const StudentPaymentsService = require('../../services/student/StudentPaymentsService');

const service = new StudentPaymentsService();

const studentPaymentsController = {
  // Get all payments for student
  async getPayments(request, reply) {
    try {
      const studentId = request.user.studentId;
      const { status, limit = 50, offset = 0 } = request.query;

      if (!studentId) {
        return reply.status(403).send({
          success: false,
          message: 'Student profile not found'
        });
      }

      const payments = await service.getPayments(studentId, { status, limit: parseInt(limit), offset: parseInt(offset) });

      console.log(`[Student Payments] Returning ${payments.length} payments for student ${studentId}`);
      const responseData = {
        success: true,
        data: payments || [],
        message: `Found ${payments.length} payments`
      };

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
      const studentId = request.user.studentId;
      const { paymentId } = request.params;

      if (!studentId) {
        return reply.status(403).send({
          success: false,
          message: 'Student profile not found'
        });
      }

      const payment = await service.getPaymentById(paymentId, studentId);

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

  // Get spending summary
  async getSpendingSummary(request, reply) {
    try {
      const studentId = request.user.studentId;
      const { startDate, endDate } = request.query;

      if (!studentId) {
        return reply.status(403).send({
          success: false,
          message: 'Student profile not found'
        });
      }

      const summary = await service.getSpendingSummary(studentId, { startDate, endDate });

      reply.send({
        success: true,
        data: summary,
      });
    } catch (error) {
      console.error('Get spending summary error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get spending summary',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },
};

module.exports = studentPaymentsController;

