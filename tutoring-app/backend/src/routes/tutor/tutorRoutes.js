const tutorController = require('../../controllers/tutor/tutorController');
const { authenticate } = require('../../middleware/auth-fastify');

// Simplified tutor routes
async function tutorRoutes(fastify, options) {
  
  // Single tutor registration endpoint
  fastify.post('/register', {
    schema: {
      body: {
        type: 'object',
        required: [
          'phoneNumber', 'firstName', 'lastName', 'email', 'password',
          'subjects', 'classes', 'qualifications', 'hourlyRate'
        ],
        properties: {
          phoneNumber: { type: 'string', pattern: '^[6-9]\\d{9}$' },
          firstName: { type: 'string', minLength: 2, maxLength: 100 },
          lastName: { type: 'string', minLength: 2, maxLength: 100 },
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 8 },
          subjects: { 
            type: 'array', 
            items: { type: 'string' },
            minItems: 1
          },
          classes: { 
            type: 'array', 
            items: { type: 'number', minimum: 6, maximum: 12 },
            minItems: 1
          },
          qualifications: { 
            type: 'array', 
            items: { type: 'string' },
            minItems: 1
          },
          hourlyRate: { type: 'number', minimum: 100 },
          experienceYears: { type: 'number', minimum: 0, default: 0 },
          bio: { type: 'string', maxLength: 1000 },
          languages: { 
            type: 'array', 
            items: { type: 'string' },
            default: []
          },
          currentOccupation: { type: 'string', maxLength: 100 },
          payoutPreference: { 
            type: 'string', 
            enum: ['DAILY', 'WEEKLY', 'MONTHLY'],
            default: 'WEEKLY'
          }
        }
      }
    }
  }, tutorController.register);

  // Resend OTP endpoint
  fastify.post('/resend-otp', {
    schema: {
      body: {
        type: 'object',
        required: ['phoneNumber'],
        properties: {
          phoneNumber: { type: 'string', pattern: '^[6-9]\\d{9}$' }
        }
      }
    }
  }, tutorController.resendOtp);

  // Note: Profile routes are handled by tutorProfileRoutes.js to avoid duplicates
  // Get tutor status (authenticated)
  fastify.get('/status', {
    preHandler: [authenticate]
  }, tutorController.getStatus);

  // Admin routes
  fastify.post('/admin/approve/:tutorId', {
    preHandler: [authenticate],
    schema: {
      params: {
        type: 'object',
        required: ['tutorId'],
        properties: {
          tutorId: { type: 'string', format: 'uuid' }
        }
      }
    }
  }, tutorController.approveTutor);

  fastify.post('/admin/reject/:tutorId', {
    preHandler: [authenticate],
    schema: {
      params: {
        type: 'object',
        required: ['tutorId'],
        properties: {
          tutorId: { type: 'string', format: 'uuid' }
        }
      },
      body: {
        type: 'object',
        properties: {
          reason: { type: 'string' }
        }
      }
    }
  }, tutorController.rejectTutor);
}

module.exports = tutorRoutes;
