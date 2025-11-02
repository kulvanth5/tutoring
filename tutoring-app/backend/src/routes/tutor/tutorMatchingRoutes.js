const tutorMatchingController = require('../../controllers/tutor/tutorMatchingController');
const { authenticate } = require('../../middleware/auth-fastify');

const tutorMatchingRoutes = async (fastify, options) => {
  // Get matching students
  fastify.get('/matching/students', {
    preHandler: [authenticate],
    schema: {
      querystring: {
        type: 'object',
        properties: {
          subject: { type: 'string' },
          classNumber: { type: 'string' },
          minRating: { type: 'number' },
          maxRate: { type: 'number' },
          limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
          offset: { type: 'integer', minimum: 0, default: 0 },
        }
      }
    }
  }, tutorMatchingController.getMatches);

  // Like student profile
  fastify.post('/matching/like/:studentId', {
    preHandler: [authenticate],
    schema: {
      params: {
        type: 'object',
        required: ['studentId'],
        properties: { studentId: { type: 'string', format: 'uuid' } }
      }
    }
  }, tutorMatchingController.likeStudent);

  // Ping student
  fastify.post('/matching/ping/:studentId', {
    preHandler: [authenticate],
    schema: {
      params: {
        type: 'object',
        required: ['studentId'],
        properties: { studentId: { type: 'string', format: 'uuid' } }
      }
    }
  }, tutorMatchingController.pingStudent);
};

module.exports = tutorMatchingRoutes;


