const TutorMatchingService = require('../../services/tutor/TutorMatchingService');

const service = new TutorMatchingService();

const tutorMatchingController = {
  async getMatches(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      if (!tutorId) {
        console.error('No tutorId found in request.user:', request.user);
        return reply.status(400).send({
          success: false,
          message: 'Tutor ID not found. Please ensure you are logged in as a tutor.'
        });
      }

      const { subject, classNumber, minRating, maxRate, limit = 20, offset = 0 } = request.query;

      console.log(`[Matching] Tutor ${tutorId} requesting students, filters:`, { subject, classNumber, limit, offset });

      const matches = await service.findMatchingStudents(tutorId, {
        subject,
        classNumber,
        minRating,
        maxRate,
        limit: parseInt(limit),
        offset: parseInt(offset),
      });

      console.log(`[Matching] Returning ${matches.length} students to tutor ${tutorId}`);
      
      const responseData = { 
        success: true, 
        data: matches || [],
        message: `Found ${matches.length} matching students`
      };
      
      console.log(`[Matching] Response data size: ${JSON.stringify(responseData).length} bytes`);
      console.log(`[Matching] Response data preview:`, JSON.stringify(responseData).substring(0, 200));

      return reply
        .code(200)
        .type('application/json')
        .send(responseData);
    } catch (error) {
      console.error('Get matches error:', error);
      console.error('Error stack:', error.stack);
      const errorResponse = {
        success: false,
        message: 'Failed to get matches',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      };
      console.error('[Matching] Error response:', JSON.stringify(errorResponse));
      return reply
        .code(500)
        .type('application/json')
        .send(errorResponse);
    }
  },

  async likeStudent(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const { studentId } = request.params;
      const result = await service.likeStudent(tutorId, studentId);
      if (!result) {
        return reply.status(404).send({ success: false, message: 'Student not found' });
      }
      reply.status(201).send({ success: true, message: 'Like sent', data: result });
    } catch (error) {
      console.error('Like student error:', error);
      reply.status(500).send({ success: false, message: 'Failed to like student' });
    }
  },

  async pingStudent(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const { studentId } = request.params;
      const result = await service.pingStudent(tutorId, studentId);
      if (!result) {
        return reply.status(404).send({ success: false, message: 'Student not found' });
      }
      reply.status(201).send({ success: true, message: 'Ping sent', data: result });
    } catch (error) {
      console.error('Ping student error:', error);
      reply.status(500).send({ success: false, message: 'Failed to ping student' });
    }
  },
};

module.exports = tutorMatchingController;


