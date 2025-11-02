const TutorAnalyticsService = require('../../services/tutor/TutorAnalyticsService');

const service = new TutorAnalyticsService();

const tutorAnalyticsController = {
  // Get analytics summary
  async getSummary(request, reply) {
    try {
      const tutorId = request.user.tutorId;

      const summary = await service.getSummary(tutorId);

      reply.send({
        success: true,
        data: summary,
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
      const tutorId = request.user.tutorId;

      const analytics = await service.getBySubject(tutorId);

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

  // Get earnings breakdown
  async getEarningsBreakdown(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const { groupBy, startDate, endDate } = request.query;

      const breakdown = await service.getEarningsBreakdown(tutorId, { groupBy, startDate, endDate });

      reply.send({
        success: true,
        data: breakdown,
      });
    } catch (error) {
      console.error('Get earnings breakdown error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get earnings breakdown',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },

  // Get feedback analytics
  async getFeedbackAnalytics(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const { subject, limit = 20 } = request.query;

      const analytics = await service.getFeedbackAnalytics(tutorId, { subject, limit: parseInt(limit) });

      reply.send({
        success: true,
        data: analytics,
      });
    } catch (error) {
      console.error('Get feedback analytics error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get feedback analytics',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },
};

module.exports = tutorAnalyticsController;

