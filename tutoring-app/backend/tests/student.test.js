const request = require('supertest');
const { fastify } = require('../src/app-fastify');

describe('Student API Endpoints', () => {
  let server;
  let testUser;
  let authToken;

  beforeAll(async () => {
    server = fastify;
    await server.ready();
  });

  afterAll(async () => {
    await server.close();
  });

  beforeEach(async () => {
    // Create a test user and student
    testUser = await testData.createUser({
      email: `studenttest${Date.now()}@example.com`,
      role: 'STUDENT'
    });
    
    await testData.createStudent(testUser.id);
    authToken = helpers.generateJWT(testUser.id, testUser.role);
  });

  describe('POST /api/students/register', () => {
    it('should register a new student successfully', async () => {
      const studentData = {
        phone_number: '9876543210',
        first_name: 'John',
        last_name: 'Doe',
        email: `newstudent${Date.now()}@example.com`,
        password: 'password123',
        grade_level: '10',
        payment_preferences: {
          method: 'razorpay',
          frequency: 'monthly'
        }
      };

      const response = await request(server)
        .post('/api/students/register')
        .send(studentData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Student registered successfully');
      expect(response.body.data.user.email).toBe(studentData.email);
      expect(response.body.data.user.role).toBe('STUDENT');
      expect(response.body.data.student.gradeLevel).toBe(studentData.grade_level);
      expect(response.body.data.token).toBeDefined();
    });

    it('should fail to register student with missing required fields', async () => {
      const studentData = {
        email: 'test@example.com',
        password: 'password123'
        // Missing phone_number, first_name, last_name
      };

      const response = await request(server)
        .post('/api/students/register')
        .send(studentData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Phone number, name, email, and password are required');
    });

    it('should fail to register student with duplicate email', async () => {
      const studentData = {
        phone_number: '9876543210',
        first_name: 'John',
        last_name: 'Doe',
        email: testUser.email, // Using existing email
        password: 'password123',
        grade_level: '10'
      };

      const response = await request(server)
        .post('/api/students/register')
        .send(studentData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('User with this email already exists');
    });
  });

  describe('GET /api/students/profile', () => {
    it('should get student profile successfully', async () => {
      const response = await request(server)
        .get('/api/students/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.id).toBe(testUser.id);
      expect(response.body.data.user.email).toBe(testUser.email);
      expect(response.body.data.student).toBeDefined();
      expect(response.body.data.student.gradeLevel).toBeDefined();
    });

    it('should fail to get profile without authentication', async () => {
      const response = await request(server)
        .get('/api/students/profile')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Access token required');
    });

    it('should fail to get profile with invalid token', async () => {
      const response = await request(server)
        .get('/api/students/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid or expired token');
    });
  });

  describe('PUT /api/students/profile', () => {
    it('should update student profile successfully', async () => {
      const updateData = {
        grade_level: '11',
        subjects_needed: ['mathematics', 'physics', 'chemistry'],
        learning_goals: 'Prepare for competitive exams',
        school: 'Updated School',
        geographic_location: 'Mumbai'
      };

      const response = await request(server)
        .put('/api/students/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Student profile updated successfully');
      expect(response.body.data.student.gradeLevel).toBe(updateData.grade_level);
      expect(response.body.data.student.subjectsNeeded).toEqual(updateData.subjects_needed);
      expect(response.body.data.student.learningGoals).toBe(updateData.learning_goals);
      expect(response.body.data.student.school).toBe(updateData.school);
      expect(response.body.data.student.geographicLocation).toBe(updateData.geographic_location);
    });

    it('should update only provided fields', async () => {
      const updateData = {
        grade_level: '12'
      };

      const response = await request(server)
        .put('/api/students/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.student.gradeLevel).toBe(updateData.grade_level);
      // Other fields should remain unchanged
    });

    it('should fail to update profile without authentication', async () => {
      const updateData = {
        grade_level: '11'
      };

      const response = await request(server)
        .put('/api/students/profile')
        .send(updateData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Access token required');
    });
  });

  describe('GET /api/students/tutors', () => {
    it('should get available tutors successfully', async () => {
      // Create some test tutors
      const tutorUser1 = await testData.createUser({ role: 'TUTOR' });
      const tutorUser2 = await testData.createUser({ role: 'TUTOR' });
      
      await testData.createTutor(tutorUser1.id, {
        subjects: ['mathematics', 'physics'],
        hourlyRate: 500.00
      });
      
      await testData.createTutor(tutorUser2.id, {
        subjects: ['chemistry', 'biology'],
        hourlyRate: 600.00
      });

      const response = await request(server)
        .get('/api/students/tutors')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.tutors).toBeDefined();
      expect(Array.isArray(response.body.data.tutors)).toBe(true);
    });

    it('should filter tutors by subject', async () => {
      // Create tutors with different subjects
      const mathTutor = await testData.createUser({ role: 'TUTOR' });
      const physicsTutor = await testData.createUser({ role: 'TUTOR' });
      
      await testData.createTutor(mathTutor.id, {
        subjects: ['mathematics'],
        hourlyRate: 500.00
      });
      
      await testData.createTutor(physicsTutor.id, {
        subjects: ['physics'],
        hourlyRate: 600.00
      });

      const response = await request(server)
        .get('/api/students/tutors?subject=mathematics')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.tutors).toBeDefined();
    });

    it('should fail to get tutors without authentication', async () => {
      const response = await request(server)
        .get('/api/students/tutors')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Access token required');
    });
  });

  describe('POST /api/students/book-class', () => {
    let tutorUser;
    let tutor;

    beforeEach(async () => {
      // Create a tutor
      tutorUser = await testData.createUser({ role: 'TUTOR' });
      tutor = await testData.createTutor(tutorUser.id, {
        subjects: ['mathematics'],
        hourlyRate: 500.00
      });
    });

    it('should book a class successfully', async () => {
      const bookingData = {
        tutor_id: tutor.id,
        subject: 'mathematics',
        scheduled_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
        duration_minutes: 60,
        meeting_link: 'https://meet.google.com/test'
      };

      const response = await request(server)
        .post('/api/students/book-class')
        .set('Authorization', `Bearer ${authToken}`)
        .send(bookingData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Class booked successfully');
      expect(response.body.data.class.tutorId).toBe(tutor.id);
      expect(response.body.data.class.subject).toBe(bookingData.subject);
      expect(response.body.data.class.durationMinutes).toBe(bookingData.duration_minutes);
    });

    it('should fail to book class with invalid tutor', async () => {
      const bookingData = {
        tutor_id: 'non-existent-id',
        subject: 'mathematics',
        scheduled_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        duration_minutes: 60
      };

      const response = await request(server)
        .post('/api/students/book-class')
        .set('Authorization', `Bearer ${authToken}`)
        .send(bookingData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Tutor not found');
    });

    it('should fail to book class with past date', async () => {
      const bookingData = {
        tutor_id: tutor.id,
        subject: 'mathematics',
        scheduled_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday
        duration_minutes: 60
      };

      const response = await request(server)
        .post('/api/students/book-class')
        .set('Authorization', `Bearer ${authToken}`)
        .send(bookingData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Cannot book class in the past');
    });

    it('should fail to book class without authentication', async () => {
      const bookingData = {
        tutor_id: tutor.id,
        subject: 'mathematics',
        scheduled_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        duration_minutes: 60
      };

      const response = await request(server)
        .post('/api/students/book-class')
        .send(bookingData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Access token required');
    });
  });

  describe('Database Operations', () => {
    it('should create student record with proper relationships', async () => {
      const user = await testData.createUser({ role: 'STUDENT' });
      const student = await testData.createStudent(user.id);

      // Verify student was created
      const dbStudent = await testPrisma.student.findUnique({
        where: { id: student.id },
        include: { user: true }
      });

      expect(dbStudent).toBeTruthy();
      expect(dbStudent.userId).toBe(user.id);
      expect(dbStudent.user.email).toBe(user.email);
    });

    it('should handle student profile updates atomically', async () => {
      const user = await testData.createUser({ role: 'STUDENT' });
      const student = await testData.createStudent(user.id);

      // Update student profile
      const updatedStudent = await testPrisma.student.update({
        where: { id: student.id },
        data: {
          gradeLevel: '11',
          subjectsNeeded: ['mathematics', 'physics'],
          learningGoals: 'Updated goals'
        }
      });

      expect(updatedStudent.gradeLevel).toBe('11');
      expect(updatedStudent.subjectsNeeded).toEqual(['mathematics', 'physics']);
      expect(updatedStudent.learningGoals).toBe('Updated goals');
    });

    it('should maintain referential integrity with classes', async () => {
      const studentUser = await testData.createUser({ role: 'STUDENT' });
      const student = await testData.createStudent(studentUser.id);
      
      const tutorUser = await testData.createUser({ role: 'TUTOR' });
      const tutor = await testData.createTutor(tutorUser.id);
      
      const classRecord = await testData.createClass(tutor.id, student.id);

      // Verify relationships
      const dbClass = await testPrisma.class.findUnique({
        where: { id: classRecord.id },
        include: {
          student: true,
          tutor: true
        }
      });

      expect(dbClass.studentId).toBe(student.id);
      expect(dbClass.tutorId).toBe(tutor.id);
      expect(dbClass.student.userId).toBe(studentUser.id);
      expect(dbClass.tutor.userId).toBe(tutorUser.id);
    });
  });
});
