const { prisma } = require('../../config/prisma');

class TutorClassesService {
  // Get classes for tutor with optional filters
  async getClasses(tutorId, options = {}) {
    const { status, limit = 50, offset = 0 } = options;

    const where = { tutorId };

    if (status) {
      const normalized = String(status).toLowerCase();
      // Accept both lowercase and uppercase variants from seed data
      where.status = { in: [normalized, normalized.toUpperCase()] };
    }

    try {
      console.log('TutorClassesService - Fetching classes:', { tutorId, status, limit, offset });
      const classes = await prisma.class.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { scheduledAt: 'desc' },
        include: {
          student: { include: { user: true } },
          // Keep payload minimal to avoid relation issues when guardian/user might be missing
          guardian: true,
        },
      });
      console.log(`TutorClassesService - Found ${classes.length} classes`);

      // Format classes for frontend
      return classes.map(classRecord => ({
        id: classRecord.id,
        tutorId: classRecord.tutorId,
        studentId: classRecord.studentId,
        studentName: classRecord.student?.user?.firstName && classRecord.student?.user?.lastName
          ? `${classRecord.student.user.firstName} ${classRecord.student.user.lastName}`
          : 'Unknown Student',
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
  async getClassById(classId, tutorId) {
    try {
      const classRecord = await prisma.class.findUnique({
        where: { id: classId },
        include: {
          student: {
            include: {
              user: true,
            },
          },
          guardian: {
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

      if (!classRecord || classRecord.tutorId !== tutorId) {
        return null;
      }

      return {
        id: classRecord.id,
        tutorId: classRecord.tutorId,
        studentId: classRecord.studentId,
        studentName: classRecord.student?.user
          ? `${classRecord.student.user.firstName} ${classRecord.student.user.lastName}`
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

  // Reschedule class
  async rescheduleClass(classId, tutorId, newScheduledAt) {
    try {
      // Verify tutor owns this class
      const classRecord = await prisma.class.findUnique({
        where: { id: classId },
      });

      if (!classRecord || classRecord.tutorId !== tutorId) {
        return null;
      }

      const updated = await prisma.class.update({
        where: { id: classId },
        data: {
          scheduledAt: newScheduledAt,
        },
      });

      return updated;
    } catch (error) {
      console.error('Error rescheduling class:', error);
      throw error;
    }
  }

  // Update class notes
  async updateClassNotes(classId, tutorId, notes) {
    try {
      const classRecord = await prisma.class.findUnique({
        where: { id: classId },
      });

      if (!classRecord || classRecord.tutorId !== tutorId) {
        return null;
      }

      const updated = await prisma.class.update({
        where: { id: classId },
        data: { classNotes: notes },
      });

      return updated;
    } catch (error) {
      console.error('Error updating class notes:', error);
      throw error;
    }
  }

  // Start class
  async startClass(classId, tutorId) {
    try {
      const classRecord = await prisma.class.findUnique({
        where: { id: classId },
      });

      if (!classRecord || classRecord.tutorId !== tutorId) {
        return null;
      }

      if (classRecord.status !== 'scheduled') {
        throw new Error('Class must be scheduled to start');
      }

      const updated = await prisma.class.update({
        where: { id: classId },
        data: { status: 'ongoing' },
      });

      return updated;
    } catch (error) {
      console.error('Error starting class:', error);
      throw error;
    }
  }

  // Complete class
  async completeClass(classId, tutorId, notes) {
    try {
      const classRecord = await prisma.class.findUnique({
        where: { id: classId },
      });

      if (!classRecord || classRecord.tutorId !== tutorId) {
        return null;
      }

      if (classRecord.status !== 'ongoing' && classRecord.status !== 'scheduled') {
        throw new Error('Class must be ongoing or scheduled to complete');
      }

      const updated = await prisma.class.update({
        where: { id: classId },
        data: {
          status: 'completed',
          classNotes: notes || classRecord.classNotes,
        },
      });

      return updated;
    } catch (error) {
      console.error('Error completing class:', error);
      throw error;
    }
  }
}

module.exports = TutorClassesService;

