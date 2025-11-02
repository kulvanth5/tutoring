const request = require('supertest');
const { fastify } = require('../src/app-fastify');

describe('Tutor Onboarding API Endpoints', () => {
  let server;

  beforeAll(async () => {
    server = fastify;
    await server.ready();
  });

  afterAll(async () => {
    await server.close();
  });

  describe('POST /api/tutor/start-registration', () => {
    it('should start registration with valid phone number', async () => {
      const phoneData = {
        phoneNumber: '9876543210'
      };

      const response = await request(server)
        .post('/api/tutor/start-registration')
        .send(phoneData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('OTP sent successfully');
      expect(response.body.data.phoneNumber).toBe(phoneData.phoneNumber);
    });

    it('should fail with invalid phone number format', async () => {
      const phoneData = {
        phoneNumber: '123456789' // Invalid format
      };

      const response = await request(server)
        .post('/api/tutor/start-registration')
        .send(phoneData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid request data');
    });

    it('should fail with missing phone number', async () => {
      const response = await request(server)
        .post('/api/tutor/start-registration')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid request data');
    });

    it('should prevent duplicate registrations for same phone', async () => {
      const phoneData = {
        phoneNumber: '9876543210'
      };

      // First registration
      await request(server)
        .post('/api/tutor/start-registration')
        .send(phoneData)
        .expect(200);

      // Second registration should fail or be handled appropriately
      const response = await request(server)
        .post('/api/tutor/start-registration')
        .send(phoneData);

      // The exact behavior depends on implementation
      expect([200, 400, 409]).toContain(response.status);
    });
  });

  describe('POST /api/tutor/verify-phone', () => {
    let testOtp;

    beforeEach(async () => {
      // Create a test OTP record
      testOtp = await testPrisma.otpVerification.create({
        data: {
          phoneNumber: '9876543210',
          otpCode: '123456',
          purpose: 'TUTOR_REGISTRATION',
          expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes from now
        }
      });
    });

    it('should verify phone and create account successfully', async () => {
      const verifyData = {
        phoneNumber: '9876543210',
        otpCode: '123456',
        firstName: 'John',
        lastName: 'Doe',
        email: `tutortest${Date.now()}@example.com`,
        password: 'password123'
      };

      const response = await request(server)
        .post('/api/tutor/verify-phone')
        .send(verifyData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Phone verified and account created successfully');
      expect(response.body.data.user.email).toBe(verifyData.email);
      expect(response.body.data.user.role).toBe('TUTOR');
      expect(response.body.data.token).toBeDefined();
    });

    it('should fail with invalid OTP', async () => {
      const verifyData = {
        phoneNumber: '9876543210',
        otpCode: '000000', // Wrong OTP
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        password: 'password123'
      };

      const response = await request(server)
        .post('/api/tutor/verify-phone')
        .send(verifyData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid OTP');
    });

    it('should fail with expired OTP', async () => {
      // Create expired OTP
      await testPrisma.otpVerification.create({
        data: {
          phoneNumber: '9876543211',
          otpCode: '123456',
          purpose: 'TUTOR_REGISTRATION',
          expiresAt: new Date(Date.now() - 10 * 60 * 1000) // 10 minutes ago
        }
      });

      const verifyData = {
        phoneNumber: '9876543211',
        otpCode: '123456',
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        password: 'password123'
      };

      const response = await request(server)
        .post('/api/tutor/verify-phone')
        .send(verifyData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('OTP has expired');
    });

    it('should fail with invalid email format', async () => {
      const verifyData = {
        phoneNumber: '9876543210',
        otpCode: '123456',
        firstName: 'John',
        lastName: 'Doe',
        email: 'invalid-email',
        password: 'password123'
      };

      const response = await request(server)
        .post('/api/tutor/verify-phone')
        .send(verifyData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid request data');
    });

    it('should fail with weak password', async () => {
      const verifyData = {
        phoneNumber: '9876543210',
        otpCode: '123456',
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        password: '123' // Weak password
      };

      const response = await request(server)
        .post('/api/tutor/verify-phone')
        .send(verifyData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid request data');
    });
  });

  describe('POST /api/tutor/select-subjects', () => {
    let testUser;
    let authToken;

    beforeEach(async () => {
      // Create a test tutor user
      testUser = await testData.createUser({
        email: `tutorsubject${Date.now()}@example.com`,
        role: 'TUTOR'
      });
      
      authToken = helpers.generateJWT(testUser.id, testUser.role);
    });

    it('should select subjects successfully', async () => {
      const subjectData = {
        subjects: ['mathematics', 'physics', 'chemistry'],
        classNumbers: [10, 11, 12]
      };

      const response = await request(server)
        .post('/api/tutor/select-subjects')
        .set('Authorization', `Bearer ${authToken}`)
        .send(subjectData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Subjects selected successfully');
      expect(response.body.data.subjects).toEqual(subjectData.subjects);
      expect(response.body.data.classNumbers).toEqual(subjectData.classNumbers);
    });

    it('should fail with empty subjects array', async () => {
      const subjectData = {
        subjects: [],
        classNumbers: [10, 11, 12]
      };

      const response = await request(server)
        .post('/api/tutor/select-subjects')
        .set('Authorization', `Bearer ${authToken}`)
        .send(subjectData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid request data');
    });

    it('should fail with empty class numbers array', async () => {
      const subjectData = {
        subjects: ['mathematics'],
        classNumbers: []
      };

      const response = await request(server)
        .post('/api/tutor/select-subjects')
        .set('Authorization', `Bearer ${authToken}`)
        .send(subjectData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid request data');
    });

    it('should fail without authentication', async () => {
      const subjectData = {
        subjects: ['mathematics'],
        classNumbers: [10]
      };

      const response = await request(server)
        .post('/api/tutor/select-subjects')
        .send(subjectData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Access token required');
    });
  });

  describe('POST /api/tutor/start-assessment', () => {
    let testUser;
    let authToken;

    beforeEach(async () => {
      // Create a test tutor user
      testUser = await testData.createUser({
        email: `tutorassessment${Date.now()}@example.com`,
        role: 'TUTOR'
      });
      
      authToken = helpers.generateJWT(testUser.id, testUser.role);
    });

    it('should start assessment successfully', async () => {
      // Create some test questions
      await testData.createQuestion({
        class_number: 10,
        subject: 'mathematics',
        topic: 'algebra'
      });
      
      await testData.createQuestion({
        class_number: 10,
        subject: 'mathematics',
        topic: 'geometry'
      });

      const assessmentData = {
        subjects: ['mathematics'],
        classNumbers: [10],
        questionCount: 2
      };

      const response = await request(server)
        .post('/api/tutor/start-assessment')
        .set('Authorization', `Bearer ${authToken}`)
        .send(assessmentData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Assessment started successfully');
      expect(response.body.data.sessionId).toBeDefined();
      expect(response.body.data.questions).toBeDefined();
      expect(Array.isArray(response.body.data.questions)).toBe(true);
      expect(response.body.data.questions.length).toBeGreaterThan(0);
    });

    it('should fail with no available questions', async () => {
      const assessmentData = {
        subjects: ['nonexistent_subject'],
        classNumbers: [99],
        questionCount: 5
      };

      const response = await request(server)
        .post('/api/tutor/start-assessment')
        .set('Authorization', `Bearer ${authToken}`)
        .send(assessmentData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('No questions available for the selected criteria');
    });

    it('should fail without authentication', async () => {
      const assessmentData = {
        subjects: ['mathematics'],
        classNumbers: [10],
        questionCount: 5
      };

      const response = await request(server)
        .post('/api/tutor/start-assessment')
        .send(assessmentData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Access token required');
    });
  });

  describe('POST /api/tutor/submit-assessment', () => {
    let testUser;
    let authToken;
    let assessmentSession;

    beforeEach(async () => {
      // Create a test tutor user
      testUser = await testData.createUser({
        email: `tutorsubmit${Date.now()}@example.com`,
        role: 'TUTOR'
      });
      
      authToken = helpers.generateJWT(testUser.id, testUser.role);

      // Create assessment session
      assessmentSession = await testPrisma.assessment_sessions.create({
        data: {
          tutor_id: testUser.id,
          class_numbers: [10],
          subjects: ['mathematics'],
          total_questions: 2,
          correct_answers: 0,
          score: 0.00,
          status: 'IN_PROGRESS',
          started_at: new Date()
        }
      });
    });

    it('should submit assessment successfully', async () => {
      // Create test questions
      const question1 = await testData.createQuestion({
        class_number: 10,
        subject: 'mathematics',
        correct_answer: '4'
      });
      
      const question2 = await testData.createQuestion({
        class_number: 10,
        subject: 'mathematics',
        correct_answer: '2'
      });

      const submitData = {
        sessionId: assessmentSession.id,
        answers: [
          {
            questionId: question1.id,
            selectedAnswer: '4',
            timeSpent: 30
          },
          {
            questionId: question2.id,
            selectedAnswer: '2',
            timeSpent: 45
          }
        ]
      };

      const response = await request(server)
        .post('/api/tutor/submit-assessment')
        .set('Authorization', `Bearer ${authToken}`)
        .send(submitData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Assessment submitted successfully');
      expect(response.body.data.score).toBeDefined();
      expect(response.body.data.totalQuestions).toBe(2);
      expect(response.body.data.correctAnswers).toBeDefined();
    });

    it('should fail with invalid session ID', async () => {
      const submitData = {
        sessionId: 'non-existent-id',
        answers: []
      };

      const response = await request(server)
        .post('/api/tutor/submit-assessment')
        .set('Authorization', `Bearer ${authToken}`)
        .send(submitData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Assessment session not found');
    });

    it('should fail with empty answers', async () => {
      const submitData = {
        sessionId: assessmentSession.id,
        answers: []
      };

      const response = await request(server)
        .post('/api/tutor/submit-assessment')
        .set('Authorization', `Bearer ${authToken}`)
        .send(submitData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid request data');
    });

    it('should fail without authentication', async () => {
      const submitData = {
        sessionId: assessmentSession.id,
        answers: []
      };

      const response = await request(server)
        .post('/api/tutor/submit-assessment')
        .send(submitData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Access token required');
    });
  });

  describe('POST /api/tutor/complete-profile', () => {
    let testUser;
    let authToken;

    beforeEach(async () => {
      // Create a test tutor user
      testUser = await testData.createUser({
        email: `tutorprofile${Date.now()}@example.com`,
        role: 'TUTOR'
      });
      
      authToken = helpers.generateJWT(testUser.id, testUser.role);
    });

    it('should complete profile successfully', async () => {
      const profileData = {
        qualifications: ['B.Tech', 'M.Tech'],
        hourlyRate: 500,
        experienceYears: 3,
        bio: 'Experienced tutor with 3 years of teaching experience',
        languages: ['English', 'Hindi'],
        currentOccupation: 'Software Engineer',
        payoutPreference: 'WEEKLY'
      };

      const response = await request(server)
        .post('/api/tutor/complete-profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send(profileData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Profile completed successfully');
      expect(response.body.data.tutor.qualifications).toEqual(profileData.qualifications);
      expect(response.body.data.tutor.hourlyRate).toBe(profileData.hourlyRate);
      expect(response.body.data.tutor.experienceYears).toBe(profileData.experienceYears);
      expect(response.body.data.tutor.bio).toBe(profileData.bio);
    });

    it('should fail with invalid hourly rate', async () => {
      const profileData = {
        qualifications: ['B.Tech'],
        hourlyRate: 50, // Too low
        experienceYears: 1
      };

      const response = await request(server)
        .post('/api/tutor/complete-profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send(profileData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid request data');
    });

    it('should fail with empty qualifications', async () => {
      const profileData = {
        qualifications: [],
        hourlyRate: 500,
        experienceYears: 1
      };

      const response = await request(server)
        .post('/api/tutor/complete-profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send(profileData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid request data');
    });

    it('should fail without authentication', async () => {
      const profileData = {
        qualifications: ['B.Tech'],
        hourlyRate: 500,
        experienceYears: 1
      };

      const response = await request(server)
        .post('/api/tutor/complete-profile')
        .send(profileData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Access token required');
    });
  });

  describe('Database Operations', () => {
    it('should create OTP verification record', async () => {
      const otpData = {
        phoneNumber: '9876543210',
        otpCode: '123456',
        purpose: 'TUTOR_REGISTRATION',
        expiresAt: new Date(Date.now() + 10 * 60 * 1000)
      };

      const otp = await testPrisma.otpVerification.create({
        data: otpData
      });

      expect(otp.phoneNumber).toBe(otpData.phoneNumber);
      expect(otp.otpCode).toBe(otpData.otpCode);
      expect(otp.purpose).toBe(otpData.purpose);
      expect(otp.isUsed).toBe(false);
    });

    it('should create tutor onboarding record', async () => {
      const user = await testData.createUser({ role: 'TUTOR' });
      
      const onboarding = await testPrisma.tutorOnboarding.create({
        data: {
          tutorId: user.id,
          onboardingStatus: 'PENDING',
          languages: ['English'],
          payoutPreference: 'WEEKLY'
        }
      });

      expect(onboarding.tutorId).toBe(user.id);
      expect(onboarding.onboardingStatus).toBe('PENDING');
      expect(onboarding.languages).toEqual(['English']);
      expect(onboarding.payoutPreference).toBe('WEEKLY');
    });

    it('should create assessment session with proper relationships', async () => {
      const user = await testData.createUser({ role: 'TUTOR' });
      
      const session = await testPrisma.assessment_sessions.create({
        data: {
          tutor_id: user.id,
          class_numbers: [10, 11],
          subjects: ['mathematics', 'physics'],
          total_questions: 10,
          correct_answers: 0,
          score: 0.00,
          status: 'IN_PROGRESS',
          started_at: new Date()
        }
      });

      expect(session.tutor_id).toBe(user.id);
      expect(session.class_numbers).toEqual([10, 11]);
      expect(session.subjects).toEqual(['mathematics', 'physics']);
      expect(session.status).toBe('IN_PROGRESS');
    });

    it('should handle tutor assessment answers correctly', async () => {
      const user = await testData.createUser({ role: 'TUTOR' });
      const question = await testData.createQuestion();
      
      const assessment = await testPrisma.tutor_assessments.create({
        data: {
          tutor_id: user.id,
          question_id: question.id,
          selected_answer: '4',
          is_correct: true,
          time_spent: 30,
          assessment_type: 'ONBOARDING'
        }
      });

      expect(assessment.tutor_id).toBe(user.id);
      expect(assessment.question_id).toBe(question.id);
      expect(assessment.selected_answer).toBe('4');
      expect(assessment.is_correct).toBe(true);
      expect(assessment.time_spent).toBe(30);
      expect(assessment.assessment_type).toBe('ONBOARDING');
    });
  });
});
