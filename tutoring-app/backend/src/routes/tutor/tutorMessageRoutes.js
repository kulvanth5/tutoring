const tutorMessageController = require('../../controllers/tutor/tutorMessageController');
const { authenticate } = require('../../middleware/auth-fastify');

const tutorMessageRoutes = async (fastify, options) => {
  // Get all conversations for tutor
  fastify.get('/messages/conversations', {
    preHandler: [authenticate],
    schema: {
      querystring: {
        type: 'object',
        properties: {
          limit: { type: 'integer', minimum: 1, maximum: 100, default: 50 },
          offset: { type: 'integer', minimum: 0, default: 0 },
        },
      },
    },
  }, tutorMessageController.getConversations);

  // Get or create conversation with a student
  fastify.post('/messages/conversations', {
    preHandler: [authenticate],
    schema: {
      body: {
        type: 'object',
        required: ['studentId'],
        properties: {
          studentId: { type: 'string', format: 'uuid' },
        },
      },
    },
  }, tutorMessageController.getOrCreateConversation);

  // Get messages for a conversation
  fastify.get('/messages/conversations/:conversationId', {
    preHandler: [authenticate],
    schema: {
      params: {
        type: 'object',
        required: ['conversationId'],
        properties: {
          conversationId: { type: 'string', format: 'uuid' },
        },
      },
      querystring: {
        type: 'object',
        properties: {
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 100 },
          offset: { type: 'integer', minimum: 0, default: 0 },
        },
      },
    },
  }, tutorMessageController.getMessages);

  // Send a message
  fastify.post('/messages/send', {
    preHandler: [authenticate],
    schema: {
      body: {
        type: 'object',
        required: ['studentId', 'content'],
        properties: {
          studentId: { type: 'string', format: 'uuid' },
          content: { type: 'string', minLength: 1, maxLength: 5000 },
          messageType: { type: 'string', enum: ['TEXT', 'IMAGE', 'FILE', 'SYSTEM'], default: 'TEXT' },
        },
      },
    },
  }, tutorMessageController.sendMessage);

  // Mark messages as read
  fastify.put('/messages/conversations/:conversationId/read', {
    preHandler: [authenticate],
    schema: {
      params: {
        type: 'object',
        required: ['conversationId'],
        properties: {
          conversationId: { type: 'string', format: 'uuid' },
        },
      },
    },
  }, tutorMessageController.markAsRead);

  // Clear all messages in a conversation
  fastify.delete('/messages/conversations/:conversationId', {
    preHandler: [authenticate],
    schema: {
      params: {
        type: 'object',
        required: ['conversationId'],
        properties: {
          conversationId: { type: 'string', format: 'uuid' },
        },
      },
    },
  }, tutorMessageController.clearMessages);
};

module.exports = tutorMessageRoutes;

