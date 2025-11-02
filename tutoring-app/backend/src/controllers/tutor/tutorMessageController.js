const TutorMessageService = require('../../services/tutor/TutorMessageService');

const service = new TutorMessageService();

const tutorMessageController = {
  /**
   * Get all conversations for tutor
   */
  async getConversations(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      if (!tutorId) {
        return reply
          .code(400)
          .type('application/json')
          .send({
            success: false,
            message: 'Tutor ID not found. Please ensure you are logged in as a tutor.',
          });
      }

      const { limit = 50, offset = 0 } = request.query;

      console.log(`[Messages] Tutor ${tutorId} requesting conversations`);
      const conversations = await service.getConversations(tutorId, {
        limit: parseInt(limit),
        offset: parseInt(offset),
      });

      console.log(`[Messages] Returning ${conversations.length} conversations`);
      const responseData = {
        success: true,
        data: conversations || [],
        message: `Found ${conversations.length} conversations`,
      };

      return reply.code(200).type('application/json').send(responseData);
    } catch (error) {
      console.error('Get conversations error:', error);
      console.error('Error stack:', error.stack);
      const errorResponse = {
        success: false,
        message: 'Failed to get conversations',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
      };
      return reply.code(500).type('application/json').send(errorResponse);
    }
  },

  /**
   * Get or create conversation with a student
   */
  async getOrCreateConversation(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      if (!tutorId) {
        return reply
          .code(400)
          .type('application/json')
          .send({
            success: false,
            message: 'Tutor ID not found. Please ensure you are logged in as a tutor.',
          });
      }

      const { studentId } = request.body;

      if (!studentId) {
        return reply
          .code(400)
          .type('application/json')
          .send({
            success: false,
            message: 'Student ID is required',
          });
      }

      console.log(`[Messages] Tutor ${tutorId} getting/creating conversation with student ${studentId}`);
      const conversation = await service.getOrCreateConversation(tutorId, studentId);

      const responseData = {
        success: true,
        data: conversation,
        message: 'Conversation retrieved',
      };

      return reply.code(200).type('application/json').send(responseData);
    } catch (error) {
      console.error('Get/create conversation error:', error);
      console.error('Error stack:', error.stack);
      const errorResponse = {
        success: false,
        message: 'Failed to get/create conversation',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
      };
      return reply.code(500).type('application/json').send(errorResponse);
    }
  },

  /**
   * Get messages for a conversation
   */
  async getMessages(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      if (!tutorId) {
        return reply
          .code(400)
          .type('application/json')
          .send({
            success: false,
            message: 'Tutor ID not found. Please ensure you are logged in as a tutor.',
          });
      }

      const { conversationId } = request.params;
      const { limit = 100, offset = 0 } = request.query;

      console.log(`[Messages] Tutor ${tutorId} requesting messages for conversation ${conversationId}`);
      const messages = await service.getMessages(conversationId, tutorId, {
        limit: parseInt(limit),
        offset: parseInt(offset),
      });

      console.log(`[Messages] Returning ${messages.length} messages`);
      const responseData = {
        success: true,
        data: messages || [],
        message: `Found ${messages.length} messages`,
      };

      return reply.code(200).type('application/json').send(responseData);
    } catch (error) {
      console.error('Get messages error:', error);
      console.error('Error stack:', error.stack);
      const errorResponse = {
        success: false,
        message: error.message || 'Failed to get messages',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
      };
      const statusCode = error.message.includes('not found') || error.message.includes('unauthorized') ? 404 : 500;
      return reply.code(statusCode).type('application/json').send(errorResponse);
    }
  },

  /**
   * Send a message
   */
  async sendMessage(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const userId = request.user.id;
      const userRole = request.user.role;

      if (!tutorId) {
        return reply
          .code(400)
          .type('application/json')
          .send({
            success: false,
            message: 'Tutor ID not found. Please ensure you are logged in as a tutor.',
          });
      }

      const { studentId, content, messageType = 'TEXT' } = request.body;

      if (!studentId || !content) {
        return reply
          .code(400)
          .type('application/json')
          .send({
            success: false,
            message: 'Student ID and content are required',
          });
      }

      console.log(`[Messages] Tutor ${tutorId} sending message to student ${studentId}`);
      const message = await service.sendMessage(
        tutorId,
        studentId,
        userId,
        userRole,
        content,
        messageType
      );

      const responseData = {
        success: true,
        data: message,
        message: 'Message sent successfully',
      };

      return reply.code(201).type('application/json').send(responseData);
    } catch (error) {
      console.error('Send message error:', error);
      console.error('Error stack:', error.stack);
      const errorResponse = {
        success: false,
        message: 'Failed to send message',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
      };
      return reply.code(500).type('application/json').send(errorResponse);
    }
  },

  /**
   * Mark messages as read
   */
  async markAsRead(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      if (!tutorId) {
        return reply
          .code(400)
          .type('application/json')
          .send({
            success: false,
            message: 'Tutor ID not found. Please ensure you are logged in as a tutor.',
          });
      }

      const { conversationId } = request.params;

      console.log(`[Messages] Tutor ${tutorId} marking messages as read in conversation ${conversationId}`);
      const result = await service.markMessagesAsRead(conversationId, tutorId);

      const responseData = {
        success: true,
        data: result,
        message: 'Messages marked as read',
      };

      return reply.code(200).type('application/json').send(responseData);
    } catch (error) {
      console.error('Mark as read error:', error);
      console.error('Error stack:', error.stack);
      const errorResponse = {
        success: false,
        message: error.message || 'Failed to mark messages as read',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
      };
      const statusCode = error.message.includes('not found') || error.message.includes('unauthorized') ? 404 : 500;
      return reply.code(statusCode).type('application/json').send(errorResponse);
    }
  },

  /**
   * Clear all messages in a conversation
   */
  async clearMessages(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      if (!tutorId) {
        return reply
          .code(400)
          .type('application/json')
          .send({
            success: false,
            message: 'Tutor ID not found. Please ensure you are logged in as a tutor.',
          });
      }

      const { conversationId } = request.params;

      console.log(`[Messages] Tutor ${tutorId} clearing messages in conversation ${conversationId}`);
      const result = await service.clearMessages(conversationId, tutorId);

      const responseData = {
        success: true,
        data: result,
        message: 'Messages cleared successfully',
      };

      return reply.code(200).type('application/json').send(responseData);
    } catch (error) {
      console.error('Clear messages error:', error);
      console.error('Error stack:', error.stack);
      const errorResponse = {
        success: false,
        message: error.message || 'Failed to clear messages',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
      };
      const statusCode = error.message.includes('not found') || error.message.includes('unauthorized') ? 404 : 500;
      return reply.code(statusCode).type('application/json').send(errorResponse);
    }
  },
};

module.exports = tutorMessageController;

