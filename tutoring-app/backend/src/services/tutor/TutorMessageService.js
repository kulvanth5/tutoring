const { prisma } = require('../../config/prisma');

class TutorMessageService {
  /**
   * Get or create conversation between tutor and student
   * @param {string} tutorId - Tutor ID
   * @param {string} studentId - Student ID
   * @returns {Promise<Object>} Conversation object
   */
  async getOrCreateConversation(tutorId, studentId) {
    try {
      // Try to find existing conversation
      let conversation = await prisma.conversation.findUnique({
        where: {
          tutorId_studentId: {
            tutorId,
            studentId,
          },
        },
        include: {
          student: {
            include: {
              user: true,
            },
          },
          tutor: {
            include: {
              user: true,
            },
          },
        },
      });

      // Create conversation if it doesn't exist
      if (!conversation) {
        conversation = await prisma.conversation.create({
          data: {
            tutorId,
            studentId,
          },
          include: {
            student: {
              include: {
                user: true,
              },
            },
            tutor: {
              include: {
                user: true,
              },
            },
          },
        });
      }

      return {
        id: conversation.id,
        tutorId: conversation.tutorId,
        studentId: conversation.studentId,
        studentName: conversation.student?.user
          ? `${conversation.student.user.firstName} ${conversation.student.user.lastName}`
          : 'Unknown Student',
        lastMessageAt: conversation.lastMessageAt?.toISOString() || null,
        createdAt: conversation.createdAt.toISOString(),
        updatedAt: conversation.updatedAt.toISOString(),
      };
    } catch (error) {
      console.error('[TutorMessageService] Error getting/creating conversation:', error);
      throw error;
    }
  }

  /**
   * Get all conversations for a tutor
   * @param {string} tutorId - Tutor ID
   * @param {Object} options - Query options (limit, offset)
   * @returns {Promise<Array>} Array of conversations
   */
  async getConversations(tutorId, options = {}) {
    const { limit = 50, offset = 0 } = options;

    try {
      const conversations = await prisma.conversation.findMany({
        where: { tutorId },
        take: limit,
        skip: offset,
        orderBy: { lastMessageAt: 'desc' },
        include: {
          student: {
            include: {
              user: true,
            },
          },
          messages: {
            take: 1,
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      return conversations.map((conv) => ({
        id: conv.id,
        tutorId: conv.tutorId,
        studentId: conv.studentId,
        studentName: conv.student?.user
          ? `${conv.student.user.firstName} ${conv.student.user.lastName}`
          : 'Unknown Student',
        lastMessage: conv.messages[0]
          ? {
              id: conv.messages[0].id,
              content: conv.messages[0].content,
              senderId: conv.messages[0].senderId,
              senderRole: conv.messages[0].senderRole,
              createdAt: conv.messages[0].createdAt.toISOString(),
            }
          : null,
        lastMessageAt: conv.lastMessageAt?.toISOString() || null,
        unreadCount: 0, // Will be calculated separately if needed
        createdAt: conv.createdAt.toISOString(),
        updatedAt: conv.updatedAt.toISOString(),
      }));
    } catch (error) {
      console.error('[TutorMessageService] Error getting conversations:', error);
      throw error;
    }
  }

  /**
   * Get messages for a conversation
   * @param {string} conversationId - Conversation ID
   * @param {string} tutorId - Tutor ID (for authorization)
   * @param {Object} options - Query options (limit, offset)
   * @returns {Promise<Array>} Array of messages
   */
  async getMessages(conversationId, tutorId, options = {}) {
    const { limit = 100, offset = 0 } = options;

    try {
      // Verify conversation belongs to tutor
      const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
      });

      if (!conversation || conversation.tutorId !== tutorId) {
        throw new Error('Conversation not found or unauthorized');
      }

      const messages = await prisma.message.findMany({
        where: { conversationId },
        take: limit,
        skip: offset,
        orderBy: { createdAt: 'asc' },
      });

      return messages.map((msg) => ({
        id: msg.id,
        conversationId: msg.conversationId,
        senderId: msg.senderId,
        senderRole: msg.senderRole,
        content: msg.content,
        messageType: msg.messageType,
        isRead: msg.isRead,
        readAt: msg.readAt?.toISOString() || null,
        createdAt: msg.createdAt.toISOString(),
        updatedAt: msg.updatedAt.toISOString(),
      }));
    } catch (error) {
      console.error('[TutorMessageService] Error getting messages:', error);
      throw error;
    }
  }

  /**
   * Send a message
   * @param {string} tutorId - Tutor ID
   * @param {string} studentId - Student ID
   * @param {string} senderId - User ID of sender
   * @param {string} senderRole - Role of sender (tutor/student)
   * @param {string} content - Message content
   * @param {string} messageType - Type of message (TEXT, IMAGE, etc.)
   * @returns {Promise<Object>} Created message
   */
  async sendMessage(tutorId, studentId, senderId, senderRole, content, messageType = 'TEXT') {
    try {
      // Get or create conversation
      const conversation = await this.getOrCreateConversation(tutorId, studentId);

      // Create message
      const message = await prisma.message.create({
        data: {
          conversationId: conversation.id,
          senderId,
          senderRole: senderRole.toUpperCase(),
          content,
          messageType: messageType.toUpperCase(),
        },
      });

      // Update conversation's lastMessageAt
      await prisma.conversation.update({
        where: { id: conversation.id },
        data: { lastMessageAt: new Date() },
      });

      return {
        id: message.id,
        conversationId: message.conversationId,
        senderId: message.senderId,
        senderRole: message.senderRole,
        content: message.content,
        messageType: message.messageType,
        isRead: message.isRead,
        readAt: message.readAt?.toISOString() || null,
        createdAt: message.createdAt.toISOString(),
        updatedAt: message.updatedAt.toISOString(),
      };
    } catch (error) {
      console.error('[TutorMessageService] Error sending message:', error);
      throw error;
    }
  }

  /**
   * Mark messages as read
   * @param {string} conversationId - Conversation ID
   * @param {string} tutorId - Tutor ID (for authorization)
   * @returns {Promise<Object>} Update result
   */
  async markMessagesAsRead(conversationId, tutorId) {
    try {
      // Verify conversation belongs to tutor
      const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
      });

      if (!conversation || conversation.tutorId !== tutorId) {
        throw new Error('Conversation not found or unauthorized');
      }

      // Mark all unread messages in this conversation as read
      const result = await prisma.message.updateMany({
        where: {
          conversationId,
          isRead: false,
          senderId: { not: conversation.tutorId }, // Only mark messages not sent by tutor
        },
        data: {
          isRead: true,
          readAt: new Date(),
        },
      });

      return {
        updatedCount: result.count,
      };
    } catch (error) {
      console.error('[TutorMessageService] Error marking messages as read:', error);
      throw error;
    }
  }

  /**
   * Clear messages in a conversation (delete all messages)
   * @param {string} conversationId - Conversation ID
   * @param {string} tutorId - Tutor ID (for authorization)
   * @returns {Promise<Object>} Delete result
   */
  async clearMessages(conversationId, tutorId) {
    try {
      // Verify conversation belongs to tutor
      const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
      });

      if (!conversation || conversation.tutorId !== tutorId) {
        throw new Error('Conversation not found or unauthorized');
      }

      // Delete all messages in the conversation
      const result = await prisma.message.deleteMany({
        where: { conversationId },
      });

      // Reset lastMessageAt
      await prisma.conversation.update({
        where: { id: conversationId },
        data: { lastMessageAt: null },
      });

      return {
        deletedCount: result.count,
      };
    } catch (error) {
      console.error('[TutorMessageService] Error clearing messages:', error);
      throw error;
    }
  }
}

module.exports = TutorMessageService;

