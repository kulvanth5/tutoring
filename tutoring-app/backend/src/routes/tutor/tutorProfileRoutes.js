const tutorProfileController = require('../../controllers/tutor/tutorProfileController');
const { authenticate } = require('../../middleware/auth-fastify');

const tutorProfileRoutes = async (fastify, options) => {
  fastify.get('/profile', { preHandler: [authenticate] }, tutorProfileController.getProfile);

  fastify.put('/profile', {
    preHandler: [authenticate],
    schema: {
      body: {
        type: 'object',
        properties: {
          firstName: { type: 'string' },
          lastName: { type: 'string' },
          bio: { type: 'string', maxLength: 1000 },
          hourlyRate: { type: 'number', minimum: 0 },
          subjects: { type: 'array', items: { type: 'string' } },
        }
      }
    }
  }, tutorProfileController.updateProfile);

  fastify.put('/profile/password', {
    preHandler: [authenticate],
    schema: { body: { type: 'object', required: ['newPasswordHash'], properties: { newPasswordHash: { type: 'string' } } } }
  }, tutorProfileController.updatePassword);

  fastify.put('/profile/payout', {
    preHandler: [authenticate],
    schema: { body: { type: 'object', required: ['payoutPreference'], properties: { payoutPreference: { type: 'string', enum: ['DAILY','WEEKLY','MONTHLY'] } } } }
  }, tutorProfileController.updatePayoutPreference);
};

module.exports = tutorProfileRoutes;


