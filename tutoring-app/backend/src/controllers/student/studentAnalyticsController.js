const StudentAnalyticsService = require('../../services/student/StudentAnalyticsService');

const service = new StudentAnalyticsService();

const studentAnalyticsController = {
  // Get analytics summary
  async getSummary(request, reply) {
    try {
      const studentId = request.user.studentId;

      if (!studentId) {
        return reply.status(403).send({
          success: false,
          message: 'Student profile not found'
        });
      }

      const analytics = await service.getSummary(studentId);

      reply.send({
        success: true,
        data: analytics,
      });
    } catch (error) {
      console.error('Get analytics summary error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get analytics summary',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },

  // Get analytics by subject
  async getBySubject(request, reply) {
    try {
      const studentId = request.user.studentId;

      if (!studentId) {
        return reply.status(403).send({
          success: false,
          message: 'Student profile not found'
        });
      }

      const analytics = await service.getBySubject(studentId);

      reply.send({
        success: true,
        data: analytics,
      });
    } catch (error) {
      console.error('Get analytics by subject error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get analytics by subject',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },

  // Get spending breakdown
  async getSpendingBreakdown(request, reply) {
    try {
      const studentId = request.user.studentId;
      const { groupBy = 'subject', startDate, endDate } = request.query;

      if (!studentId) {
        return reply.status(403).send({
          success: false,
          message: 'Student profile not found'
        });
      }

      const breakdown = await service.getSpendingBreakdown(studentId, { groupBy, startDate, endDate });

      reply.send({
        success: true,
        data: breakdown,
      });
    } catch (error) {
      console.error('Get spending breakdown error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get spending breakdown',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },
};

module.exports = studentAnalyticsController;

