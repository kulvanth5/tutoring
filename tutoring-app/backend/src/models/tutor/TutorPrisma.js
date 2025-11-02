const { prisma } = require('../../config/prisma');

class TutorPrisma {
  constructor(data) {
    this.id = data.id;
    this.userId = data.userId;
    this.qualifications = data.qualifications;
    this.subjects = data.subjects;
    this.hourlyRate = data.hourlyRate;
    this.experienceYears = data.experienceYears;
    this.bio = data.bio;
    this.availabilitySchedule = data.availabilitySchedule;
    this.rating = data.rating;
    this.totalClasses = data.totalClasses;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
    
    // Include relations if they exist
    if (data.user) this.user = data.user;
    if (data.classes) this.classes = data.classes;
    if (data.payments) this.payments = data.payments;
    if (data.feedbacks) this.feedbacks = data.feedbacks;
    if (data.tutorAvailability) this.tutorAvailability = data.tutorAvailability;
  }

  // Create a new tutor profile
  static async create(tutorData) {
    const { 
      userId, 
      qualifications, 
      subjects, 
      hourlyRate, 
      experienceYears,
      bio,
      availabilitySchedule
    } = tutorData;
    
    const tutor = await prisma.tutor.create({
      data: {
        userId,
        qualifications: qualifications || [],
        subjects: subjects || [],
        hourlyRate: parseFloat(hourlyRate),
        experienceYears: experienceYears || 0,
        bio: bio || '',
        availabilitySchedule: availabilitySchedule || {},
      },
      include: {
        user: true,
      },
    });
    
    return new TutorPrisma(tutor);
  }

  // Find tutor by ID
  static async findById(id) {
    const tutor = await prisma.tutor.findUnique({
      where: { id },
      include: {
        user: true,
        classes: {
          include: {
            student: {
              include: {
                user: true,
              },
            },
          },
          orderBy: { scheduledAt: 'desc' },
        },
        tutorAvailability: true,
        feedbacks: {
          include: {
            student: {
              include: {
                user: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    
    return tutor ? new TutorPrisma(tutor) : null;
  }

  // Find tutor by user ID
  static async findByUserId(userId) {
    const tutor = await prisma.tutor.findFirst({
      where: { userId },
      include: {
        user: true,
        classes: {
          include: {
            student: {
              include: {
                user: true,
              },
            },
          },
          orderBy: { scheduledAt: 'desc' },
        },
        tutorAvailability: true,
        feedbacks: {
          include: {
            student: {
              include: {
                user: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    
    return tutor ? new TutorPrisma(tutor) : null;
  }

  // Find tutors with filters
  static async findAll(filters = {}, limit = 20, offset = 0) {
    const where = {};
    
    if (filters.subjects && filters.subjects.length > 0) {
      where.subjects = {
        hasSome: filters.subjects,
      };
    }
    
    if (filters.minHourlyRate) {
      where.hourlyRate = {
        gte: parseFloat(filters.minHourlyRate),
      };
    }
    
    if (filters.maxHourlyRate) {
      where.hourlyRate = {
        ...where.hourlyRate,
        lte: parseFloat(filters.maxHourlyRate),
      };
    }
    
    if (filters.minRating) {
      where.rating = {
        gte: parseFloat(filters.minRating),
      };
    }
    
    if (filters.experienceYears) {
      where.experienceYears = {
        gte: parseInt(filters.experienceYears),
      };
    }
    
    if (filters.search) {
      where.OR = [
        { bio: { contains: filters.search, mode: 'insensitive' } },
        { qualifications: { hasSome: [filters.search] } },
        { subjects: { hasSome: [filters.search] } },
      ];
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

  // Update tutor profile
  async update(updateData) {
    const updatedTutor = await prisma.tutor.update({
      where: { id: this.id },
      data: updateData,
      include: {
        user: true,
        classes: {
          include: {
            student: {
              include: {
                user: true,
              },
            },
          },
        },
        tutorAvailability: true,
        feedbacks: true,
      },
    });
    
    return new TutorPrisma(updatedTutor);
  }

  // Update availability schedule
  async updateAvailabilitySchedule(schedule) {
    const updatedTutor = await prisma.tutor.update({
      where: { id: this.id },
      data: { 
        availabilitySchedule: schedule,
        updatedAt: new Date(),
      },
      include: {
        user: true,
      },
    });
    
    return new TutorPrisma(updatedTutor);
  }

  // Add availability slot
  async addAvailabilitySlot(dayOfWeek, startTime, endTime) {
    const availability = await prisma.tutorAvailability.create({
      data: {
        tutorId: this.id,
        dayOfWeek,
        startTime,
        endTime,
        isAvailable: true,
      },
    });
    
    return availability;
  }

  // Remove availability slot
  async removeAvailabilitySlot(availabilityId) {
    await prisma.tutorAvailability.delete({
      where: { id: availabilityId },
    });
  }

  // Get availability slots
  async getAvailabilitySlots() {
    const slots = await prisma.tutorAvailability.findMany({
      where: { 
        tutorId: this.id,
        isAvailable: true,
      },
      orderBy: [
        { dayOfWeek: 'asc' },
        { startTime: 'asc' },
      ],
    });
    
    return slots;
  }

  // Update rating (called when feedback is added)
  async updateRating() {
    const feedbacks = await prisma.feedback.findMany({
      where: { tutorId: this.id },
      select: { rating: true },
    });
    
    if (feedbacks.length > 0) {
      const averageRating = feedbacks.reduce((sum, feedback) => sum + feedback.rating, 0) / feedbacks.length;
      
      const updatedTutor = await prisma.tutor.update({
        where: { id: this.id },
        data: { 
          rating: parseFloat(averageRating.toFixed(2)),
          updatedAt: new Date(),
        },
      });
      
      return new TutorPrisma(updatedTutor);
    }
    
    return this;
  }

  // Increment total classes
  async incrementTotalClasses() {
    const updatedTutor = await prisma.tutor.update({
      where: { id: this.id },
      data: { 
        totalClasses: { increment: 1 },
        updatedAt: new Date(),
      },
    });
    
    return new TutorPrisma(updatedTutor);
  }

  // Get tutor statistics
  async getStatistics() {
    const [
      totalClasses,
      completedClasses,
      upcomingClasses,
      totalEarnings,
      averageRating,
      totalFeedbacks,
    ] = await Promise.all([
      prisma.class.count({ where: { tutorId: this.id } }),
      prisma.class.count({ where: { tutorId: this.id, status: 'COMPLETED' } }),
      prisma.class.count({ where: { tutorId: this.id, status: 'SCHEDULED' } }),
      prisma.payment.aggregate({
        where: { 
          tutorId: this.id,
          status: 'COMPLETED',
        },
        _sum: { amount: true },
      }),
      prisma.feedback.aggregate({
        where: { tutorId: this.id },
        _avg: { rating: true },
      }),
      prisma.feedback.count({ where: { tutorId: this.id } }),
    ]);

    return {
      totalClasses,
      completedClasses,
      upcomingClasses,
      cancelledClasses: totalClasses - completedClasses - upcomingClasses,
      totalEarnings: totalEarnings._sum.amount || 0,
      averageRating: averageRating._avg.rating || 0,
      totalFeedbacks,
      completionRate: totalClasses > 0 ? (completedClasses / totalClasses) * 100 : 0,
    };
  }

  // Get upcoming classes
  async getUpcomingClasses(limit = 10) {
    const classes = await prisma.class.findMany({
      where: {
        tutorId: this.id,
        status: 'SCHEDULED',
        scheduledAt: { gte: new Date() },
      },
      orderBy: { scheduledAt: 'asc' },
      take: limit,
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
      },
    });

    return classes.map(classRecord => new (require('./ClassPrisma'))(classRecord));
  }

  // Get recent feedbacks
  async getRecentFeedbacks(limit = 5) {
    const feedbacks = await prisma.feedback.findMany({
      where: { tutorId: this.id },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        student: {
          include: {
            user: true,
          },
        },
        class: true,
      },
    });

    return feedbacks;
  }

  // Search tutors by subject
  static async searchBySubject(subject, filters = {}, limit = 20, offset = 0) {
    const where = {
      subjects: {
        has: subject,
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

  // Delete tutor
  static async delete(id) {
    await prisma.tutor.delete({
      where: { id },
    });
  }

  // Get top-rated tutors
  static async getTopRated(limit = 10) {
    const tutors = await prisma.tutor.findMany({
      orderBy: { rating: 'desc' },
      take: limit,
      include: {
        user: true,
        classes: {
          where: { status: 'COMPLETED' },
        },
        feedbacks: true,
      },
    });

    return tutors.map(tutor => new TutorPrisma(tutor));
  }

  // Get tutors by location (if location data is added later)
  static async findByLocation(location, radius = 10) {
    // This would require adding location fields to the schema
    // For now, return empty array
    return [];
  }
}

module.exports = TutorPrisma;
