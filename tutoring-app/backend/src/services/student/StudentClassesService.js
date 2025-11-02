const { prisma } = require('../../config/prisma');

class StudentClassesService {
  // Get classes for student with optional filters
  async getClasses(studentId, options = {}) {
    const { status, limit = 50, offset = 0 } = options;

    const where = { studentId };

    if (status) {
      const normalized = String(status).toLowerCase();
      // Accept both lowercase and uppercase variants from seed data
      where.status = { in: [normalized, normalized.toUpperCase()] };
    }

    try {
      console.log('StudentClassesService - Fetching classes:', { studentId, status, limit, offset });
      const classes = await prisma.class.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { scheduledAt: 'desc' },
        include: {
          tutor: { include: { user: true } },
          guardian: true,
        },
      });
      console.log(`StudentClassesService - Found ${classes.length} classes`);

      // Format classes for frontend
      return classes.map(classRecord => ({
        id: classRecord.id,
        tutorId: classRecord.tutorId,
        studentId: classRecord.studentId,
        tutorName: classRecord.tutor?.user?.firstName && classRecord.tutor?.user?.lastName
          ? `${classRecord.tutor.user.firstName} ${classRecord.tutor.user.lastName}`
          : 'Unknown Tutor',
        subject: classRecord.subject,
        scheduledAt: classRecord.scheduledAt.toISOString(),
        durationMinutes: classRecord.durationMinutes,
        status: classRecord.status,
        meetingLink: classRecord.meetingLink,
        classNotes: classRecord.classNotes,
        rating: classRecord.rating ? Number(classRecord.rating) : null,
        feedback: classRecord.feedback,
        createdAt: classRecord.createdAt.toISOString(),
        updatedAt: classRecord.updatedAt ? classRecord.updatedAt.toISOString() : null,
      }));
    } catch (error) {
      console.error('Error fetching classes:', error);
      throw error;
    }
  }

  // Get single class
  async getClassById(classId, studentId) {
    try {
      const classRecord = await prisma.class.findUnique({
        where: { id: classId },
        include: {
          tutor: {
            include: {
              user: true,
            },
          },
          guardian: {
            include: {
              user: true,
            },
          },
          student: {
            include: {
              user: true,
            },
          },
        },
      });

      if (!classRecord || classRecord.studentId !== studentId) {
        return null;
      }

      return {
        id: classRecord.id,
        tutorId: classRecord.tutorId,
        studentId: classRecord.studentId,
        tutorName: classRecord.tutor?.user
          ? `${classRecord.tutor.user.firstName} ${classRecord.tutor.user.lastName}`
          : 'Unknown',
        subject: classRecord.subject,
        scheduledAt: classRecord.scheduledAt.toISOString(),
        durationMinutes: classRecord.durationMinutes,
        status: classRecord.status,
        meetingLink: classRecord.meetingLink,
        classNotes: classRecord.classNotes,
        rating: classRecord.rating ? Number(classRecord.rating) : null,
        feedback: classRecord.feedback,
        createdAt: classRecord.createdAt.toISOString(),
        updatedAt: classRecord.updatedAt ? classRecord.updatedAt.toISOString() : null,
      };
    } catch (error) {
      console.error('Error fetching class:', error);
      throw error;
    }
  }

  // Cancel class
  async cancelClass(classId, studentId) {
    try {
      // Verify student owns this class
      const classRecord = await prisma.class.findUnique({
        where: { id: classId },
      });

      if (!classRecord || classRecord.studentId !== studentId) {
        return null;
      }

      if (classRecord.status === 'completed' || classRecord.status === 'cancelled') {
        throw new Error('Cannot cancel a completed or already cancelled class');
      }

      const updated = await prisma.class.update({
        where: { id: classId },
        data: {
          status: 'cancelled',
        },
      });

      return updated;
    } catch (error) {
      console.error('Error cancelling class:', error);
      throw error;
    }
  }
}

module.exports = StudentClassesService;

