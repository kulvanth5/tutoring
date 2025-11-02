const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

// Test database configuration
const testPrisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.TEST_DATABASE_URL || 'postgresql://postgres:password@localhost:5432/tutoring_app_test'
    }
  }
});

// Global test setup
beforeAll(async () => {
  // Connect to test database
  await testPrisma.$connect();
  
  // Clean database before running tests
  await cleanDatabase();
});

// Global test teardown
afterAll(async () => {
  // Clean database after all tests
  await cleanDatabase();
  
  // Disconnect from database
  await testPrisma.$disconnect();
});

// Clean database function
async function cleanDatabase() {
  const tablenames = await testPrisma.$queryRaw`
    SELECT tablename FROM pg_tables WHERE schemaname='public'
  `;

  const tables = tablenames
    .map(({ tablename }) => tablename)
    .filter((name) => name !== '_prisma_migrations')
    .map((name) => `"public"."${name}"`)
    .join(', ');

  try {
    await testPrisma.$executeRawUnsafe(`TRUNCATE TABLE ${tables} CASCADE;`);
  } catch (error) {
    console.log('Error cleaning database:', error);
  }
}

// Test data factories
const testData = {
  createUser: async (overrides = {}) => {
    const defaultData = {
      email: `test${Date.now()}@example.com`,
      passwordHash: await bcrypt.hash('password123', 12),
      firstName: 'Test',
      lastName: 'User',
      phone: '9876543210',
      role: 'STUDENT',
      isVerified: true,
      isActive: true,
      ...overrides
    };

    return await testPrisma.user.create({
      data: defaultData
    });
  },

  createTutor: async (userId, overrides = {}) => {
    const defaultData = {
      userId,
      qualifications: ['B.Tech', 'M.Tech'],
      subjects: ['mathematics', 'physics'],
      hourlyRate: 500.00,
      experienceYears: 3,
      bio: 'Experienced tutor with 3 years of teaching experience',
      rating: 4.5,
      totalClasses: 50,
      ...overrides
    };

    return await testPrisma.tutor.create({
      data: defaultData
    });
  },

  createStudent: async (userId, overrides = {}) => {
    const defaultData = {
      userId,
      gradeLevel: '10',
      subjectsNeeded: ['mathematics', 'physics'],
      learningGoals: 'Improve problem-solving skills',
      school: 'Test School',
      geographicLocation: 'Delhi',
      ...overrides
    };

    return await testPrisma.student.create({
      data: defaultData
    });
  },

  createGuardian: async (userId, overrides = {}) => {
    const defaultData = {
      userId,
      relationship: 'Parent',
      emergencyContact: '9876543210',
      ...overrides
    };

    return await testPrisma.guardian.create({
      data: defaultData
    });
  },

  createClass: async (tutorId, studentId, overrides = {}) => {
    const defaultData = {
      tutorId,
      studentId,
      subject: 'mathematics',
      scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      durationMinutes: 60,
      status: 'scheduled',
      meetingLink: 'https://meet.google.com/test',
      ...overrides
    };

    return await testPrisma.class.create({
      data: defaultData
    });
  },

  createQuestion: async (overrides = {}) => {
    const defaultData = {
      class_number: 10,
      subject: 'mathematics',
      topic: 'algebra',
      question_text: 'What is 2 + 2?',
      options: ['3', '4', '5', '6'],
      correct_answer: '4',
      difficulty: 'EASY',
      explanation: 'Basic addition',
      tags: ['basic', 'arithmetic'],
      is_active: true,
      ...overrides
    };

    return await testPrisma.questions.create({
      data: defaultData
    });
  },

  createPayment: async (classId, tutorId, studentId, overrides = {}) => {
    const defaultData = {
      classId,
      tutorId,
      studentId,
      amount: 500.00,
      currency: 'INR',
      status: 'pending',
      paymentMethod: 'razorpay',
      ...overrides
    };

    return await testPrisma.payment.create({
      data: defaultData
    });
  },

  createFeedback: async (classId, tutorId, studentId, overrides = {}) => {
    const defaultData = {
      classId,
      tutorId,
      studentId,
      rating: 5,
      feedbackText: 'Excellent teaching!',
      feedbackType: 'general',
      isAnonymous: false,
      ...overrides
    };

    return await testPrisma.feedback.create({
      data: defaultData
    });
  }
};

// Helper functions
const helpers = {
  generateJWT: (userId, role = 'STUDENT') => {
    const jwt = require('jsonwebtoken');
    return jwt.sign(
      { userId, role },
      process.env.JWT_SECRET || 'test-secret',
      { expiresIn: '1h' }
    );
  },

  createAuthHeaders: (token) => ({
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }),

  waitFor: (ms) => new Promise(resolve => setTimeout(resolve, ms))
};

// Export for use in tests
global.testPrisma = testPrisma;
global.testData = testData;
global.helpers = helpers;
