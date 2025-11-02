const studentClassesController = require('../../controllers/student/studentClassesController');
const { authenticate } = require('../../middleware/auth-fastify');

// Student classes routes
const studentClassesRoutes = async (fastify, options) => {
  // Get all classes for student
  fastify.get('/classes', {
    preHandler: [authenticate],
    schema: {
      querystring: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['scheduled', 'ongoing', 'completed', 'cancelled'] },
          limit: { type: 'integer', minimum: 1, maximum: 100, default: 50 },
          offset: { type: 'integer', minimum: 0, default: 0 },
        }
      }
    }
  }, studentClassesController.getClasses);

  // Get single class
  fastify.get('/classes/:classId', {
    preHandler: [authenticate],
    schema: {
      params: {
        type: 'object',
        required: ['classId'],
        properties: {
          classId: { type: 'string', format: 'uuid' }
        }
      }
    }
  }, studentClassesController.getClassById);

  // Cancel class
  fastify.put('/classes/:classId/cancel', {
    preHandler: [authenticate],
    schema: {
      params: {
        type: 'object',
        required: ['classId'],
        properties: {
          classId: { type: 'string', format: 'uuid' }
        }
      }
    }
  }, studentClassesController.cancelClass);
};

module.exports = studentClassesRoutes;

