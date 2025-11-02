const TutorClassesService = require('../../services/tutor/TutorClassesService');

const service = new TutorClassesService();

const tutorClassesController = {
  // Get all classes for tutor
  async getClasses(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const { status, limit = 50, offset = 0 } = request.query;

      const classes = await service.getClasses(tutorId, { status, limit: parseInt(limit), offset: parseInt(offset) });

      console.log(`[Classes] Returning ${classes.length} classes for tutor ${tutorId}`);
      const responseData = {
        success: true,
        data: classes || [],
        message: `Found ${classes.length} classes`
      };
      console.log(`[Classes] Response data size: ${JSON.stringify(responseData).length} bytes`);

      return reply
        .code(200)
        .type('application/json')
        .send(responseData);
    } catch (error) {
      console.error('Get classes error:', error);
      console.error('Error stack:', error.stack);
      const errorResponse = {
        success: false,
        message: 'Failed to get classes',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      };
      return reply
        .code(500)
        .type('application/json')
        .send(errorResponse);
    }
  },

  // Get single class
  async getClassById(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const { classId } = request.params;

      const classRecord = await service.getClassById(classId, tutorId);

      if (!classRecord) {
        return reply.status(404).send({
          success: false,
          message: 'Class not found'
        });
      }

      reply.send({
        success: true,
        data: classRecord,
      });
    } catch (error) {
      console.error('Get class by id error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get class',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },

  // Reschedule class
  async rescheduleClass(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const { classId } = request.params;
      const { scheduledAt } = request.body;

      const updated = await service.rescheduleClass(classId, tutorId, new Date(scheduledAt));

      if (!updated) {
        return reply.status(404).send({
          success: false,
          message: 'Class not found or you do not have permission'
        });
      }

      reply.send({
        success: true,
        message: 'Class rescheduled successfully',
        data: updated,
      });
    } catch (error) {
      console.error('Reschedule class error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to reschedule class',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },

  // Update class notes
  async updateClassNotes(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const { classId } = request.params;
      const { notes } = request.body;

      const updated = await service.updateClassNotes(classId, tutorId, notes);

      if (!updated) {
        return reply.status(404).send({
          success: false,
          message: 'Class not found or you do not have permission'
        });
      }

      reply.send({
        success: true,
        message: 'Class notes updated successfully',
        data: updated,
      });
    } catch (error) {
      console.error('Update class notes error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to update class notes',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },

  // Start class
  async startClass(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const { classId } = request.params;

      const updated = await service.startClass(classId, tutorId);

      if (!updated) {
        return reply.status(404).send({
          success: false,
          message: 'Class not found or cannot be started'
        });
      }

      reply.send({
        success: true,
        message: 'Class started successfully',
        data: updated,
      });
    } catch (error) {
      console.error('Start class error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to start class',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },

  // Complete class
  async completeClass(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const { classId } = request.params;
      const { notes } = request.body || {};

      const updated = await service.completeClass(classId, tutorId, notes);

      if (!updated) {
        return reply.status(404).send({
          success: false,
          message: 'Class not found or cannot be completed'
        });
      }

      reply.send({
        success: true,
        message: 'Class completed successfully',
        data: updated,
      });
    } catch (error) {
      console.error('Complete class error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to complete class',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },
};

module.exports = tutorClassesController;

