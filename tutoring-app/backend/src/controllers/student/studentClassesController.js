const StudentClassesService = require('../../services/student/StudentClassesService');

const service = new StudentClassesService();

const studentClassesController = {
  // Get all classes for student
  async getClasses(request, reply) {
    try {
      const studentId = request.user.studentId;
      const { status, limit = 50, offset = 0 } = request.query;

      if (!studentId) {
        return reply.status(403).send({
          success: false,
          message: 'Student profile not found'
        });
      }

      const classes = await service.getClasses(studentId, { status, limit: parseInt(limit), offset: parseInt(offset) });

      console.log(`[Student Classes] Returning ${classes.length} classes for student ${studentId}`);
      const responseData = {
        success: true,
        data: classes || [],
        message: `Found ${classes.length} classes`
      };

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
      const studentId = request.user.studentId;
      const { classId } = request.params;

      if (!studentId) {
        return reply.status(403).send({
          success: false,
          message: 'Student profile not found'
        });
      }

      const classRecord = await service.getClassById(classId, studentId);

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

  // Cancel class
  async cancelClass(request, reply) {
    try {
      const studentId = request.user.studentId;
      const { classId } = request.params;

      if (!studentId) {
        return reply.status(403).send({
          success: false,
          message: 'Student profile not found'
        });
      }

      const updated = await service.cancelClass(classId, studentId);

      if (!updated) {
        return reply.status(404).send({
          success: false,
          message: 'Class not found or you do not have permission'
        });
      }

      reply.send({
        success: true,
        message: 'Class cancelled successfully',
        data: updated,
      });
    } catch (error) {
      console.error('Cancel class error:', error);
      reply.status(500).send({
        success: false,
        message: error.message || 'Failed to cancel class',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },
};

module.exports = studentClassesController;

