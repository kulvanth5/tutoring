const StudentController = require('../../controllers/student/studentController');
const { authenticate } = require('../../middleware/auth-fastify');

// Student registration routes (no auth required)
const studentRegistrationRoutes = async (fastify, options) => {
  // Student registration
  fastify.post('/register', {
    schema: {
      body: {
        type: 'object',
        required: ['phone_number', 'first_name', 'last_name', 'email', 'password'],
        properties: {
          phone_number: { type: 'string', minLength: 10, maxLength: 15 },
          first_name: { type: 'string', minLength: 1, maxLength: 100 },
          last_name: { type: 'string', minLength: 1, maxLength: 100 },
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 6 },
          grade_level: { type: 'string' },
          payment_preferences: { type: 'object' }
        }
      }
    }
  }, StudentController.register);

  // Get available schools
  fastify.get('/schools', StudentController.getAvailableSchools);

  // Get available locations
  fastify.get('/locations', StudentController.getAvailableLocations);

  // Get payment preferences
  fastify.get('/payment-preferences', StudentController.getPaymentPreferences);

  // Get grade levels
  fastify.get('/grade-levels', StudentController.getGradeLevels);

  // Get learning goal templates
  fastify.get('/learning-goal-templates', StudentController.getLearningGoalTemplates);
};

// Student profile routes (auth required)
const studentProfileRoutes = async (fastify, options) => {
  // Add auth middleware to all routes
  fastify.addHook('preHandler', authenticate);

  // Create student profile (for existing users)
  fastify.post('/profile', {
    schema: {
      body: {
        type: 'object',
        required: ['subjects_needed', 'school', 'geographic_location'],
        properties: {
          grade_level: { type: 'string' },
          subjects_needed: { 
            type: 'array', 
            items: { type: 'string' },
            minItems: 1
          },
          learning_goals: { type: 'string' },
          preferred_schedule: { type: 'object' },
          guardian_id: { type: 'string' },
          school: { type: 'string', minLength: 1, maxLength: 200 },
          geographic_location: { type: 'string', minLength: 1, maxLength: 200 },
          payment_preferences: { type: 'object' }
        }
      }
    }
  }, StudentController.createProfile);

  // Get student profile
  fastify.get('/profile/me', StudentController.getProfile);

  // Update student profile
  fastify.put('/profile', {
    schema: {
      body: {
        type: 'object',
        properties: {
          grade_level: { type: 'string' },
          subjects_needed: { 
            type: 'array', 
            items: { type: 'string' },
            minItems: 1
          },
          learning_goals: { type: 'string' },
          preferred_schedule: { type: 'object' },
          guardian_id: { type: 'string' },
          school: { type: 'string', minLength: 1, maxLength: 200 },
          geographic_location: { type: 'string', minLength: 1, maxLength: 200 },
          payment_preferences: { type: 'object' }
        }
      }
    }
  }, StudentController.updateProfile);

  // Delete student profile
  fastify.delete('/profile', StudentController.deleteProfile);

  // Get recommended tutors
  fastify.get('/recommended-tutors', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 }
        }
      }
    }
  }, StudentController.getRecommendedTutors);

  // Search tutors
  fastify.get('/search-tutors', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 50, default: 20 },
          subjects: { type: 'array', items: { type: 'string' } },
          minRate: { type: 'number', minimum: 0 },
          maxRate: { type: 'number', minimum: 0 },
          minExperience: { type: 'integer', minimum: 0 },
          searchTerm: { type: 'string' }
        }
      }
    }
  }, StudentController.searchTutors);
};

// Public student routes (no auth required)
const studentPublicRoutes = async (fastify, options) => {
  // Get all students (for tutors to browse)
  fastify.get('/browse', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 50, default: 20 },
          grade_level: { type: 'string' },
          subjects_needed: { type: 'array', items: { type: 'string' } }
        }
      }
    }
  }, StudentController.getAllStudents);

  // Get student by ID (public profile)
  fastify.get('/:studentId', {
    schema: {
      params: {
        type: 'object',
        properties: {
          studentId: { type: 'string' }
        },
        required: ['studentId']
      }
    }
  }, StudentController.getStudentById);
};

module.exports = async (fastify, options) => {
  // Register student registration routes
  await fastify.register(studentRegistrationRoutes, { prefix: '/register' });
  
  // Register student profile routes
  await fastify.register(studentProfileRoutes, { prefix: '/profile' });
  
  // Register public student routes
  await fastify.register(studentPublicRoutes);
};
