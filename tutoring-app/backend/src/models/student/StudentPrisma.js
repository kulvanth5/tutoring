const { prisma } = require('../../config/prisma');

class StudentPrisma {
  constructor(data) {
    this.id = data.id;
    this.userId = data.userId;
    this.gradeLevel = data.gradeLevel;
    this.subjectsNeeded = data.subjectsNeeded;
    this.learningGoals = data.learningGoals;
    this.preferredSchedule = data.preferredSchedule;
    this.guardianId = data.guardianId;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
    
    // Include relations if they exist
    if (data.user) this.user = data.user;
    if (data.guardian) this.guardian = data.guardian;
    if (data.classes) this.classes = data.classes;
    if (data.payments) this.payments = data.payments;
    if (data.feedbacks) this.feedbacks = data.feedbacks;
  }

  // Create a new student profile
  static async create(studentData) {
    const { 
      userId, 
      gradeLevel, 
      subjectsNeeded, 
      learningGoals, 
      preferredSchedule,
      guardianId
    } = studentData;
    
    const student = await prisma.student.create({
      data: {
        userId,
        gradeLevel: gradeLevel || '',
        subjectsNeeded: subjectsNeeded || [],
        learningGoals: learningGoals || '',
        preferredSchedule: preferredSchedule || {},
        guardianId: guardianId || null,
      },
      include: {
        user: true,
        guardian: {
          include: {
            user: true,
          },
        },
      },
    });
    
    return new StudentPrisma(student);
  }

  // Find student by ID
  static async findById(id) {
    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        user: true,
        guardian: {
          include: {
            user: true,
          },
        },
        classes: {
          include: {
            tutor: {
              include: {
                user: true,
              },
            },
          },
          orderBy: { scheduledAt: 'desc' },
        },
        payments: true,
        feedbacks: {
          include: {
            tutor: {
              include: {
                user: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    
    return student ? new StudentPrisma(student) : null;
  }

  // Find student by user ID
  static async findByUserId(userId) {
    const student = await prisma.student.findUnique({
      where: { userId },
      include: {
        user: true,
        guardian: {
          include: {
            user: true,
          },
        },
        classes: {
          include: {
            tutor: {
              include: {
                user: true,
              },
            },
          },
          orderBy: { scheduledAt: 'desc' },
        },
        payments: true,
        feedbacks: {
          include: {
            tutor: {
              include: {
                user: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    
    return student ? new StudentPrisma(student) : null;
  }

  // Find students with filters
  static async findAll(filters = {}, limit = 20, offset = 0) {
    const where = {};
    
    if (filters.gradeLevel) where.gradeLevel = filters.gradeLevel;
    if (filters.subjectsNeeded && filters.subjectsNeeded.length > 0) {
      where.subjectsNeeded = {
        hasSome: filters.subjectsNeeded,
      };
    }
    if (filters.guardianId) where.guardianId = filters.guardianId;
    
    if (filters.search) {
      where.OR = [
        { gradeLevel: { contains: filters.search, mode: 'insensitive' } },
        { learningGoals: { contains: filters.search, mode: 'insensitive' } },
        { subjectsNeeded: { hasSome: [filters.search] } },
      ];
    }

    const students = await prisma.student.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: true,
        guardian: {
          include: {
            user: true,
          },
        },
        classes: {
          where: { status: 'COMPLETED' },
        },
        feedbacks: true,
      },
    });

    return students.map(student => new StudentPrisma(student));
  }

  // Update student profile
  async update(updateData) {
    const updatedStudent = await prisma.student.update({
      where: { id: this.id },
      data: updateData,
      include: {
        user: true,
        guardian: {
          include: {
            user: true,
          },
        },
        classes: {
          include: {
            tutor: {
              include: {
                user: true,
              },
            },
          },
        },
        payments: true,
        feedbacks: true,
      },
    });
    
    return new StudentPrisma(updatedStudent);
  }

  // Update subjects needed
  async updateSubjectsNeeded(subjects) {
    const updatedStudent = await prisma.student.update({
      where: { id: this.id },
      data: { 
        subjectsNeeded: subjects,
        updatedAt: new Date(),
      },
      include: {
        user: true,
      },
    });
    
    return new StudentPrisma(updatedStudent);
  }

  // Update learning goals
  async updateLearningGoals(goals) {
    const updatedStudent = await prisma.student.update({
      where: { id: this.id },
      data: { 
        learningGoals: goals,
        updatedAt: new Date(),
      },
      include: {
        user: true,
      },
    });
    
    return new StudentPrisma(updatedStudent);
  }

  // Update preferred schedule
  async updatePreferredSchedule(schedule) {
    const updatedStudent = await prisma.student.update({
      where: { id: this.id },
      data: { 
        preferredSchedule: schedule,
        updatedAt: new Date(),
      },
      include: {
        user: true,
      },
    });
    
    return new StudentPrisma(updatedStudent);
  }

  // Link to guardian
  async linkToGuardian(guardianId) {
    const updatedStudent = await prisma.student.update({
      where: { id: this.id },
      data: { 
        guardianId,
        updatedAt: new Date(),
      },
      include: {
        user: true,
        guardian: {
          include: {
            user: true,
          },
        },
      },
    });
    
    return new StudentPrisma(updatedStudent);
  }

  // Unlink from guardian
  async unlinkFromGuardian() {
    const updatedStudent = await prisma.student.update({
      where: { id: this.id },
      data: { 
        guardianId: null,
        updatedAt: new Date(),
      },
      include: {
        user: true,
      },
    });
    
    return new StudentPrisma(updatedStudent);
  }

  // Get student statistics
  async getStatistics() {
    const [
      totalClasses,
      completedClasses,
      upcomingClasses,
      totalSpent,
      averageRating,
      totalFeedbacks,
    ] = await Promise.all([
      prisma.class.count({ where: { studentId: this.id } }),
      prisma.class.count({ where: { studentId: this.id, status: 'COMPLETED' } }),
      prisma.class.count({ where: { studentId: this.id, status: 'SCHEDULED' } }),
      prisma.payment.aggregate({
        where: { 
          studentId: this.id,
          status: 'COMPLETED',
        },
        _sum: { amount: true },
      }),
      prisma.feedback.aggregate({
        where: { studentId: this.id },
        _avg: { rating: true },
      }),
      prisma.feedback.count({ where: { studentId: this.id } }),
    ]);

    return {
      totalClasses,
      completedClasses,
      upcomingClasses,
      cancelledClasses: totalClasses - completedClasses - upcomingClasses,
      totalSpent: totalSpent._sum.amount || 0,
      averageRating: averageRating._avg.rating || 0,
      totalFeedbacks,
      completionRate: totalClasses > 0 ? (completedClasses / totalClasses) * 100 : 0,
    };
  }

  // Get upcoming classes
  async getUpcomingClasses(limit = 10) {
    const classes = await prisma.class.findMany({
      where: {
        studentId: this.id,
        status: 'SCHEDULED',
        scheduledAt: { gte: new Date() },
      },
      orderBy: { scheduledAt: 'asc' },
      take: limit,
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
      },
    });

    return classes.map(classRecord => new (require('./ClassPrisma'))(classRecord));
  }

  // Get completed classes
  async getCompletedClasses(limit = 10) {
    const classes = await prisma.class.findMany({
      where: {
        studentId: this.id,
        status: 'COMPLETED',
      },
      orderBy: { scheduledAt: 'desc' },
      take: limit,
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
        feedbacks: true,
      },
    });

    return classes.map(classRecord => new (require('./ClassPrisma'))(classRecord));
  }

  // Get recent feedbacks given
  async getRecentFeedbacksGiven(limit = 5) {
    const feedbacks = await prisma.feedback.findMany({
      where: { studentId: this.id },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        tutor: {
          include: {
            user: true,
          },
        },
        class: true,
      },
    });

    return feedbacks;
  }

  // Get recent feedbacks received
  async getRecentFeedbacksReceived(limit = 5) {
    const feedbacks = await prisma.feedback.findMany({
      where: { 
        class: {
          studentId: this.id,
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        tutor: {
          include: {
            user: true,
          },
        },
        class: true,
      },
    });

    return feedbacks;
  }

  // Search tutors by subjects needed
  async findTutorsBySubjectsNeeded(filters = {}, limit = 20, offset = 0) {
    const TutorPrisma = require('./TutorPrisma');
    
    const where = {
      subjects: {
        hasSome: this.subjectsNeeded,
      },
    };
    
    if (filters.minRating) {
      where.rating = { gte: parseFloat(filters.minRating) };
    }
    
    if (filters.maxHourlyRate) {
      where.hourlyRate = { lte: parseFloat(filters.maxHourlyRate) };
    }

    const tutors = await prisma.tutor.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: { rating: 'desc' },
      include: {
        user: true,
        classes: {
          where: { status: 'COMPLETED' },
        },
        feedbacks: true,
        tutorAvailability: true,
      },
    });

    return tutors.map(tutor => new TutorPrisma(tutor));
  }

  // Get payment history
  async getPaymentHistory(limit = 20, offset = 0) {
    const payments = await prisma.payment.findMany({
      where: { studentId: this.id },
      orderBy: { createdAt: 'desc' },
      skip: offset,
      take: limit,
      include: {
        class: {
          include: {
            tutor: {
              include: {
                user: true,
              },
            },
          },
        },
        guardian: {
          include: {
            user: true,
          },
        },
      },
    });

    return payments;
  }

  // Delete student
  static async delete(id) {
    await prisma.student.delete({
      where: { id },
    });
  }

  // Get students by guardian
  static async findByGuardian(guardianId, limit = 20, offset = 0) {
    const students = await prisma.student.findMany({
      where: { guardianId },
      skip: offset,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: true,
        guardian: {
          include: {
            user: true,
          },
        },
        classes: {
          orderBy: { scheduledAt: 'desc' },
        },
        payments: true,
        feedbacks: true,
      },
    });

    return students.map(student => new StudentPrisma(student));
  }

  // Get students without guardian
  static async findWithoutGuardian(limit = 20, offset = 0) {
    const students = await prisma.student.findMany({
      where: { guardianId: null },
      skip: offset,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: true,
        classes: {
          orderBy: { scheduledAt: 'desc' },
        },
        payments: true,
        feedbacks: true,
      },
    });

    return students.map(student => new StudentPrisma(student));
  }
}

module.exports = StudentPrisma;
