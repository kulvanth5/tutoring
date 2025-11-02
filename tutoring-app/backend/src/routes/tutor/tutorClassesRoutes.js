const TutorClassesController = require('../../controllers/tutor/tutorClassesController');
const { authenticate } = require('../../middleware/auth-fastify');

// Tutor classes routes
const tutorClassesRoutes = async (fastify, options) => {
  // Get all classes for tutor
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
  }, TutorClassesController.getClasses);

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
  }, TutorClassesController.getClassById);

  // Reschedule class
  fastify.put('/classes/:classId/reschedule', {
    preHandler: [authenticate],
    schema: {
      params: {
        type: 'object',
        required: ['classId'],
        properties: {
          classId: { type: 'string', format: 'uuid' }
        }
      },
      body: {
        type: 'object',
        required: ['scheduledAt'],
        properties: {
          scheduledAt: { type: 'string', format: 'date-time' }
        }
      }
    }
  }, TutorClassesController.rescheduleClass);

  // Update class notes
  fastify.put('/classes/:classId/notes', {
    preHandler: [authenticate],
    schema: {
      params: {
        type: 'object',
        required: ['classId'],
        properties: {
          classId: { type: 'string', format: 'uuid' }
        }
      },
      body: {
        type: 'object',
        required: ['notes'],
        properties: {
          notes: { type: 'string', maxLength: 1000 }
        }
      }
    }
  }, TutorClassesController.updateClassNotes);

  // Start class (mark as ONGOING)
  fastify.put('/classes/:classId/start', {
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
  }, TutorClassesController.startClass);

  // Complete class
  fastify.put('/classes/:classId/complete', {
    preHandler: [authenticate],
    schema: {
      params: {
        type: 'object',
        required: ['classId'],
        properties: {
          classId: { type: 'string', format: 'uuid' }
        }
      },
      body: {
        type: 'object',
        properties: {
          notes: { type: 'string', maxLength: 1000 }
        }
      }
    }
  }, TutorClassesController.completeClass);
};

module.exports = tutorClassesRoutes;

