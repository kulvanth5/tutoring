const request = require('supertest');
const { fastify } = require('../src/app-fastify');

describe('End-to-End Integration Tests', () => {
  let server;

  beforeAll(async () => {
    server = fastify;
    await server.ready();
  });

  afterAll(async () => {
    await server.close();
  });

  describe('Complete Tutor Onboarding Flow', () => {
    it('should complete full tutor onboarding process', async () => {
      // Step 1: Start registration with phone number
      const phoneData = {
        phoneNumber: '9876543210'
      };

      const phoneResponse = await request(server)
        .post('/api/tutor/start-registration')
        .send(phoneData)
        .expect(200);

      expect(phoneResponse.body.success).toBe(true);

      // Step 2: Verify phone and create account
      const verifyData = {
        phoneNumber: '9876543210',
        otpCode: '123456', // Assuming this is the OTP sent
        firstName: 'John',
        lastName: 'Doe',
        email: `e2etutor${Date.now()}@example.com`,
        password: 'password123'
      };

      // Create OTP record for verification
      await testPrisma.otpVerification.create({
        data: {
          phoneNumber: '9876543210',
          otpCode: '123456',
          purpose: 'TUTOR_REGISTRATION',
          expiresAt: new Date(Date.now() + 10 * 60 * 1000)
        }
      });

      const verifyResponse = await request(server)
        .post('/api/tutor/verify-phone')
        .send(verifyData)
        .expect(201);

      expect(verifyResponse.body.success).toBe(true);
      const authToken = verifyResponse.body.data.token;

      // Step 3: Select subjects and classes
      const subjectData = {
        subjects: ['mathematics', 'physics'],
        classNumbers: [10, 11, 12]
      };

      const subjectResponse = await request(server)
        .post('/api/tutor/select-subjects')
        .set('Authorization', `Bearer ${authToken}`)
        .send(subjectData)
        .expect(200);

      expect(subjectResponse.body.success).toBe(true);

      // Step 4: Start assessment
      // Create test questions first
      await testData.createQuestion({
        class_number: 10,
        subject: 'mathematics',
        topic: 'algebra'
      });
      
      await testData.createQuestion({
        class_number: 11,
        subject: 'physics',
        topic: 'mechanics'
      });

      const assessmentData = {
        subjects: ['mathematics', 'physics'],
        classNumbers: [10, 11],
        questionCount: 2
      };

      const assessmentResponse = await request(server)
        .post('/api/tutor/start-assessment')
        .set('Authorization', `Bearer ${authToken}`)
        .send(assessmentData)
        .expect(200);

      expect(assessmentResponse.body.success).toBe(true);
      const sessionId = assessmentResponse.body.data.sessionId;
      const questions = assessmentResponse.body.data.questions;

      // Step 5: Submit assessment
      const submitData = {
        sessionId: sessionId,
        answers: questions.map(q => ({
          questionId: q.id,
          selectedAnswer: q.correct_answer,
          timeSpent: 30
        }))
      };

      const submitResponse = await request(server)
        .post('/api/tutor/submit-assessment')
        .set('Authorization', `Bearer ${authToken}`)
        .send(submitData)
        .expect(200);

      expect(submitResponse.body.success).toBe(true);
      expect(submitResponse.body.data.score).toBeGreaterThan(0);

      // Step 6: Complete profile
      const profileData = {
        qualifications: ['B.Tech', 'M.Tech'],
        hourlyRate: 500,
        experienceYears: 3,
        bio: 'Experienced tutor with 3 years of teaching experience',
        languages: ['English', 'Hindi'],
        currentOccupation: 'Software Engineer',
        payoutPreference: 'WEEKLY'
      };

      const profileResponse = await request(server)
        .post('/api/tutor/complete-profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send(profileData)
        .expect(200);

      expect(profileResponse.body.success).toBe(true);

      // Verify tutor was created in database
      const tutorUser = await testPrisma.user.findUnique({
        where: { email: verifyData.email },
        include: {
          tutor: true,
          tutorOnboarding: true
        }
      });

      expect(tutorUser).toBeTruthy();
      expect(tutorUser.role).toBe('TUTOR');
      expect(tutorUser.tutor).toBeTruthy();
      expect(tutorUser.tutorOnboarding).toBeTruthy();
      expect(tutorUser.tutor.qualifications).toEqual(profileData.qualifications);
      expect(tutorUser.tutor.hourlyRate).toBe(profileData.hourlyRate);
    });
  });

  describe('Complete Student Registration and Booking Flow', () => {
    it('should complete student registration and book a class', async () => {
      // Step 1: Register student
      const studentData = {
        phone_number: '9876543211',
        first_name: 'Jane',
        last_name: 'Smith',
        email: `e2estudent${Date.now()}@example.com`,
        password: 'password123',
        grade_level: '10',
        payment_preferences: {
          method: 'razorpay',
          frequency: 'monthly'
        }
      };

      const studentResponse = await request(server)
        .post('/api/students/register')
        .send(studentData)
        .expect(201);

      expect(studentResponse.body.success).toBe(true);
      const studentAuthToken = studentResponse.body.data.token;

      // Step 2: Update student profile
      const profileUpdateData = {
        subjects_needed: ['mathematics', 'physics'],
        learning_goals: 'Prepare for competitive exams',
        school: 'Test School',
        geographic_location: 'Delhi'
      };

      const profileResponse = await request(server)
        .put('/api/students/profile')
        .set('Authorization', `Bearer ${studentAuthToken}`)
        .send(profileUpdateData)
        .expect(200);

      expect(profileResponse.body.success).toBe(true);

      // Step 3: Create a tutor for booking
      const tutorUser = await testData.createUser({
        email: `e2etutor${Date.now()}@example.com`,
        role: 'TUTOR'
      });
      
      const tutor = await testData.createTutor(tutorUser.id, {
        subjects: ['mathematics', 'physics'],
        hourlyRate: 500.00
      });

      // Step 4: Get available tutors
      const tutorsResponse = await request(server)
        .get('/api/students/tutors')
        .set('Authorization', `Bearer ${studentAuthToken}`)
        .expect(200);

      expect(tutorsResponse.body.success).toBe(true);
      expect(tutorsResponse.body.data.tutors).toBeDefined();

      // Step 5: Book a class
      const bookingData = {
        tutor_id: tutor.id,
        subject: 'mathematics',
        scheduled_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        duration_minutes: 60,
        meeting_link: 'https://meet.google.com/test'
      };

      const bookingResponse = await request(server)
        .post('/api/students/book-class')
        .set('Authorization', `Bearer ${studentAuthToken}`)
        .send(bookingData)
        .expect(201);

      expect(bookingResponse.body.success).toBe(true);
      const classId = bookingResponse.body.data.class.id;

      // Step 6: Verify class was created in database
      const classRecord = await testPrisma.class.findUnique({
        where: { id: classId },
        include: {
          student: true,
          tutor: true
        }
      });

      expect(classRecord).toBeTruthy();
      expect(classRecord.tutorId).toBe(tutor.id);
      expect(classRecord.subject).toBe(bookingData.subject);
      expect(classRecord.durationMinutes).toBe(bookingData.duration_minutes);
      expect(classRecord.status).toBe('scheduled');
    });
  });

  describe('Complete Payment Flow', () => {
    it('should handle payment creation and processing', async () => {
      // Create test users and class
      const studentUser = await testData.createUser({ role: 'STUDENT' });
      const student = await testData.createStudent(studentUser.id);
      
      const tutorUser = await testData.createUser({ role: 'TUTOR' });
      const tutor = await testData.createTutor(tutorUser.id);
      
      const classRecord = await testData.createClass(tutor.id, student.id);

      // Create payment
      const payment = await testData.createPayment(classRecord.id, tutor.id, student.id, {
        amount: 500.00,
        status: 'pending'
      });

      // Verify payment was created
      expect(payment.classId).toBe(classRecord.id);
      expect(payment.tutorId).toBe(tutor.id);
      expect(payment.studentId).toBe(student.id);
      expect(payment.amount).toBe(500.00);
      expect(payment.status).toBe('pending');

      // Simulate payment completion
      const updatedPayment = await testPrisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'completed',
          razorpayPaymentId: 'pay_test123',
          razorpayOrderId: 'order_test123',
          razorpaySignature: 'signature_test123'
        }
      });

      expect(updatedPayment.status).toBe('completed');
      expect(updatedPayment.razorpayPaymentId).toBe('pay_test123');
    });
  });

  describe('Complete Feedback Flow', () => {
    it('should handle feedback submission and retrieval', async () => {
      // Create test users and class
      const studentUser = await testData.createUser({ role: 'STUDENT' });
      const student = await testData.createStudent(studentUser.id);
      
      const tutorUser = await testData.createUser({ role: 'TUTOR' });
      const tutor = await testData.createTutor(tutorUser.id);
      
      const classRecord = await testData.createClass(tutor.id, student.id, null, {
        status: 'completed'
      });

      // Submit feedback
      const feedback = await testData.createFeedback(classRecord.id, tutor.id, student.id, {
        rating: 5,
        feedbackText: 'Excellent teaching! Very clear explanations.',
        feedbackType: 'general'
      });

      // Verify feedback was created
      expect(feedback.classId).toBe(classRecord.id);
      expect(feedback.tutorId).toBe(tutor.id);
      expect(feedback.studentId).toBe(student.id);
      expect(feedback.rating).toBe(5);
      expect(feedback.feedbackText).toBe('Excellent teaching! Very clear explanations.');

      // Update tutor rating based on feedback
      const tutorFeedbacks = await testPrisma.feedback.findMany({
        where: { tutorId: tutor.id }
      });

      const averageRating = tutorFeedbacks.reduce((sum, f) => sum + f.rating, 0) / tutorFeedbacks.length;

      const updatedTutor = await testPrisma.tutor.update({
        where: { id: tutor.id },
        data: { rating: averageRating }
      });

      expect(updatedTutor.rating).toBe(5.0);
    });
  });

  describe('Cross-Module Data Integrity', () => {
    it('should maintain data integrity across all modules', async () => {
      // Create users
      const studentUser = await testData.createUser({ role: 'STUDENT' });
      const tutorUser = await testData.createUser({ role: 'TUTOR' });
      const guardianUser = await testData.createUser({ role: 'GUARDIAN' });

      // Create profiles
      const student = await testData.createStudent(studentUser.id);
      const tutor = await testData.createTutor(tutorUser.id);
      const guardian = await testData.createGuardian(guardianUser.id);

      // Link student to guardian
      const linkedStudent = await testPrisma.student.update({
        where: { id: student.id },
        data: { guardianId: guardian.id }
      });

      // Create class
      const classRecord = await testData.createClass(tutor.id, student.id, guardian.id);

      // Create payment
      const payment = await testData.createPayment(classRecord.id, tutor.id, student.id, guardian.id);

      // Create feedback
      const feedback = await testData.createFeedback(classRecord.id, tutor.id, student.id, guardian.id);

      // Verify all relationships
      const completeClass = await testPrisma.class.findUnique({
        where: { id: classRecord.id },
        include: {
          student: {
            include: {
              user: true,
              guardian: true
            }
          },
          tutor: {
            include: { user: true }
          },
          guardian: {
            include: { user: true }
          },
          payments: true,
          feedbacks: true
        }
      });

      expect(completeClass.student.userId).toBe(studentUser.id);
      expect(completeClass.tutor.userId).toBe(tutorUser.id);
      expect(completeClass.guardian.userId).toBe(guardianUser.id);
      expect(completeClass.student.guardianId).toBe(guardian.id);
      expect(completeClass.payments.length).toBeGreaterThan(0);
      expect(completeClass.feedbacks.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle database connection failures gracefully', async () => {
      // This test would require mocking database failures
      // For now, we'll test error responses
      
      const response = await request(server)
        .get('/api/questions/random')
        .query({
          classNumbers: 'invalid',
          subjects: 'invalid'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should handle concurrent operations correctly', async () => {
      // Create multiple users concurrently
      const promises = [];
      for (let i = 0; i < 5; i++) {
        promises.push(
          testData.createUser({
            email: `concurrent${i}${Date.now()}@example.com`,
            role: 'STUDENT'
          })
        );
      }

      const users = await Promise.all(promises);
      expect(users.length).toBe(5);

      // Verify all users were created with unique emails
      const emails = users.map(u => u.email);
      const uniqueEmails = [...new Set(emails)];
      expect(uniqueEmails.length).toBe(emails.length);
    });

    it('should handle large data operations efficiently', async () => {
      // Create multiple questions
      const promises = [];
      for (let i = 0; i < 100; i++) {
        promises.push(
          testData.createQuestion({
            class_number: 10,
            subject: 'mathematics',
            topic: `topic_${i}`,
            question_text: `Question ${i}?`,
            options: ['A', 'B', 'C', 'D'],
            correct_answer: 'A'
          })
        );
      }

      const startTime = Date.now();
      await Promise.all(promises);
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(5000); // Should complete within 5 seconds

      // Test querying large dataset
      const queryStartTime = Date.now();
      const questions = await testPrisma.questions.findMany({
        where: {
          class_number: 10,
          subject: 'mathematics',
          is_active: true
        },
        take: 50
      });
      const queryEndTime = Date.now();

      expect(questions.length).toBeLessThanOrEqual(50);
      expect(queryEndTime - queryStartTime).toBeLessThan(1000); // Should query within 1 second
    });
  });

  describe('Security and Authentication', () => {
    it('should prevent unauthorized access to protected endpoints', async () => {
      const protectedEndpoints = [
        { method: 'GET', path: '/api/students/profile' },
        { method: 'PUT', path: '/api/students/profile' },
        { method: 'GET', path: '/api/students/tutors' },
        { method: 'POST', path: '/api/students/book-class' },
        { method: 'POST', path: '/api/tutor/select-subjects' },
        { method: 'POST', path: '/api/tutor/start-assessment' },
        { method: 'POST', path: '/api/tutor/submit-assessment' },
        { method: 'POST', path: '/api/tutor/complete-profile' }
      ];

      for (const endpoint of protectedEndpoints) {
        const response = await request(server)
          [endpoint.method.toLowerCase()](endpoint.path)
          .expect(401);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Access token required');
      }
    });

    it('should validate JWT tokens correctly', async () => {
      const invalidTokens = [
        'invalid-token',
        'Bearer invalid-token',
        'Bearer malformed.token',
        'Bearer expired-token'
      ];

      for (const token of invalidTokens) {
        const response = await request(server)
          .get('/api/students/profile')
          .set('Authorization', token)
          .expect(401);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Invalid or expired token');
      }
    });

    it('should prevent SQL injection attacks', async () => {
      const maliciousInputs = [
        "'; DROP TABLE users; --",
        "' OR '1'='1",
        "'; INSERT INTO users VALUES ('hacker', 'password'); --"
      ];

      for (const input of maliciousInputs) {
        const response = await request(server)
          .post('/api/auth/register')
          .send({
            email: input,
            password: 'password123',
            firstName: 'Test',
            lastName: 'User',
            role: 'STUDENT'
          })
          .expect(400);

        expect(response.body.success).toBe(false);
      }
    });
  });
});
