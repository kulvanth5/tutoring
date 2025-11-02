const request = require('supertest');
const { fastify } = require('../src/app-fastify');

describe('Authentication API Endpoints', () => {
  let server;

  beforeAll(async () => {
    server = fastify;
    await server.ready();
  });

  afterAll(async () => {
    await server.close();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        email: `test${Date.now()}@example.com`,
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        phone: '9876543210',
        role: 'STUDENT'
      };

      const response = await request(server)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('User registered successfully');
      expect(response.body.data.user.email).toBe(userData.email);
      expect(response.body.data.user.firstName).toBe(userData.firstName);
      expect(response.body.data.user.lastName).toBe(userData.lastName);
      expect(response.body.data.user.role).toBe(userData.role);
      expect(response.body.data.token).toBeDefined();
    });

    it('should fail to register with invalid email', async () => {
      const userData = {
        email: 'invalid-email',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'STUDENT'
      };

      const response = await request(server)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
    });

    it('should fail to register with weak password', async () => {
      const userData = {
        email: 'test@example.com',
        password: '123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'STUDENT'
      };

      const response = await request(server)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
    });

    it('should fail to register with missing required fields', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123'
        // Missing firstName, lastName, role
      };

      const response = await request(server)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
    });

    it('should fail to register with duplicate email', async () => {
      const userData = {
        email: 'duplicate@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'STUDENT'
      };

      // Register first user
      await request(server)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      // Try to register with same email
      const response = await request(server)
        .post('/api/auth/register')
        .send(userData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('User with this email already exists');
    });

    it('should register users with different roles', async () => {
      const roles = ['STUDENT', 'TUTOR', 'GUARDIAN', 'ADMIN'];
      
      for (const role of roles) {
        const userData = {
          email: `test${role}${Date.now()}@example.com`,
          password: 'password123',
          firstName: 'John',
          lastName: 'Doe',
          role: role
        };

        const response = await request(server)
          .post('/api/auth/register')
          .send(userData)
          .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.data.user.role).toBe(role);
      }
    });
  });

  describe('POST /api/auth/login', () => {
    let testUser;

    beforeEach(async () => {
      // Create a test user
      testUser = await testData.createUser({
        email: 'logintest@example.com',
        passwordHash: await bcrypt.hash('password123', 12)
      });
    });

    it('should login with valid credentials', async () => {
      const loginData = {
        email: 'logintest@example.com',
        password: 'password123'
      };

      const response = await request(server)
        .post('/api/auth/login')
        .send(loginData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Login successful');
      expect(response.body.data.user.email).toBe(loginData.email);
      expect(response.body.data.token).toBeDefined();
    });

    it('should fail to login with invalid email', async () => {
      const loginData = {
        email: 'nonexistent@example.com',
        password: 'password123'
      };

      const response = await request(server)
        .post('/api/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid email or password');
    });

    it('should fail to login with invalid password', async () => {
      const loginData = {
        email: 'logintest@example.com',
        password: 'wrongpassword'
      };

      const response = await request(server)
        .post('/api/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid email or password');
    });

    it('should fail to login with missing credentials', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
    });

    it('should fail to login with invalid email format', async () => {
      const loginData = {
        email: 'invalid-email',
        password: 'password123'
      };

      const response = await request(server)
        .post('/api/auth/login')
        .send(loginData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
    });
  });

  describe('GET /api/auth/verify', () => {
    let testUser;
    let authToken;

    beforeEach(async () => {
      // Create a test user
      testUser = await testData.createUser({
        email: 'verifytest@example.com'
      });
      
      // Generate JWT token
      authToken = helpers.generateJWT(testUser.id, testUser.role);
    });

    it('should verify valid token', async () => {
      const response = await request(server)
        .get('/api/auth/verify')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Token is valid');
      expect(response.body.data.user.id).toBe(testUser.id);
      expect(response.body.data.user.email).toBe(testUser.email);
    });

    it('should fail to verify without token', async () => {
      const response = await request(server)
        .get('/api/auth/verify')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Access token required');
    });

    it('should fail to verify with invalid token', async () => {
      const response = await request(server)
        .get('/api/auth/verify')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid or expired token');
    });

    it('should fail to verify with malformed token', async () => {
      const response = await request(server)
        .get('/api/auth/verify')
        .set('Authorization', 'Bearer malformed.token')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid or expired token');
    });

    it('should fail to verify with expired token', async () => {
      // Create an expired token
      const jwt = require('jsonwebtoken');
      const expiredToken = jwt.sign(
        { userId: testUser.id, role: testUser.role },
        process.env.JWT_SECRET || 'test-secret',
        { expiresIn: '-1h' } // Expired 1 hour ago
      );

      const response = await request(server)
        .get('/api/auth/verify')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid or expired token');
    });

    it('should fail to verify token for non-existent user', async () => {
      // Create token for non-existent user
      const jwt = require('jsonwebtoken');
      const fakeToken = jwt.sign(
        { userId: 'non-existent-id', role: 'STUDENT' },
        process.env.JWT_SECRET || 'test-secret',
        { expiresIn: '1h' }
      );

      const response = await request(server)
        .get('/api/auth/verify')
        .set('Authorization', `Bearer ${fakeToken}`)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('User not found');
    });
  });

  describe('Database Operations', () => {
    it('should create user in database with hashed password', async () => {
      const userData = {
        email: `dbtest${Date.now()}@example.com`,
        password: 'password123',
        firstName: 'DB',
        lastName: 'Test',
        role: 'STUDENT'
      };

      const response = await request(server)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      // Verify user was created in database
      const dbUser = await testPrisma.user.findUnique({
        where: { email: userData.email }
      });

      expect(dbUser).toBeTruthy();
      expect(dbUser.email).toBe(userData.email);
      expect(dbUser.firstName).toBe(userData.firstName);
      expect(dbUser.lastName).toBe(userData.lastName);
      expect(dbUser.role).toBe(userData.role);
      expect(dbUser.passwordHash).toBeDefined();
      expect(dbUser.passwordHash).not.toBe(userData.password); // Should be hashed
      
      // Verify password hash is valid
      const isValidPassword = await bcrypt.compare(userData.password, dbUser.passwordHash);
      expect(isValidPassword).toBe(true);
    });

    it('should handle concurrent user registrations', async () => {
      const promises = [];
      
      // Create 5 concurrent registration requests
      for (let i = 0; i < 5; i++) {
        const userData = {
          email: `concurrent${i}${Date.now()}@example.com`,
          password: 'password123',
          firstName: 'Concurrent',
          lastName: 'Test',
          role: 'STUDENT'
        };

        promises.push(
          request(server)
            .post('/api/auth/register')
            .send(userData)
        );
      }

      const responses = await Promise.all(promises);
      
      // All should succeed
      responses.forEach(response => {
        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
      });
    });

    it('should maintain data integrity with foreign key constraints', async () => {
      // Create a user
      const user = await testData.createUser();
      
      // Create related records
      const tutor = await testData.createTutor(user.id);
      const student = await testData.createStudent(user.id);
      
      // Verify relationships
      const dbUser = await testPrisma.user.findUnique({
        where: { id: user.id },
        include: {
          tutor: true,
          student: true
        }
      });

      expect(dbUser.tutor).toBeTruthy();
      expect(dbUser.tutor.userId).toBe(user.id);
      expect(dbUser.student).toBeTruthy();
      expect(dbUser.student.userId).toBe(user.id);
    });
  });
});
