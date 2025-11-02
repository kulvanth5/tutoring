const { generateToken, verifyToken } = require('../middleware/auth-fastify');
const UserPrisma = require('../models/UserPrisma');
const bcrypt = require('bcryptjs');

// Auth routes
const authRoutes = async (fastify, options) => {
  // Login endpoint
  fastify.post('/login', {
    schema: {
      body: {
        type: 'object',
        required: ['phoneNumber', 'password'],
        properties: {
          phoneNumber: { type: 'string', minLength: 10 },
          password: { type: 'string', minLength: 6 }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { phoneNumber, password } = request.body;

      // Find user by phone number
      const user = await UserPrisma.findByPhone(phoneNumber);
      if (!user) {
        return reply.status(401).send({
          success: false,
          message: 'Invalid phone number or password'
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.passwordHash);
      if (!isValidPassword) {
        return reply.status(401).send({
          success: false,
          message: 'Invalid phone number or password'
        });
      }

      // Generate token
      const token = generateToken(user.id, user.role);

      reply.send({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            role: user.role
          },
          token
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      reply.status(500).send({
        success: false,
        message: 'Login failed',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  });

  // Register endpoint (generic user registration)
  fastify.post('/register', {
    schema: {
      body: {
        type: 'object',
        required: ['email', 'password', 'firstName', 'lastName', 'role'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 6 },
          firstName: { type: 'string', minLength: 1, maxLength: 100 },
          lastName: { type: 'string', minLength: 1, maxLength: 100 },
          phone: { type: 'string' },
          role: { type: 'string', enum: ['STUDENT', 'TUTOR', 'GUARDIAN', 'ADMIN'] }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { email, password, firstName, lastName, phone, role } = request.body;

      // Check if user already exists
      const existingUser = await UserPrisma.findByEmail(email);
      if (existingUser) {
        return reply.status(409).send({
          success: false,
          message: 'User with this email already exists'
        });
      }

      // Create user (UserPrisma.create will hash the password)
      const user = await UserPrisma.create({
        email: email.trim().toLowerCase(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone?.trim() || null,
        role: role.toUpperCase()
      });

      // Generate token
      const token = generateToken(user.id, user.role);

      reply.status(201).send({
        success: true,
        message: 'User registered successfully',
        data: {
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            role: user.role
          },
          token
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      reply.status(500).send({
        success: false,
        message: 'Registration failed',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  });

  // Verify token endpoint
  fastify.get('/verify', {
    preHandler: async (request, reply) => {
      const authHeader = request.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return reply.status(401).send({
          success: false,
          message: 'Access token required'
        });
      }

      const token = authHeader.substring(7);
      const decoded = verifyToken(token);

      if (!decoded) {
        return reply.status(401).send({
          success: false,
          message: 'Invalid or expired token'
        });
      }

      request.user = decoded;
    }
  }, async (request, reply) => {
    try {
      const user = await UserPrisma.findById(request.user.userId);
      
      if (!user) {
        return reply.status(401).send({
          success: false,
          message: 'User not found'
        });
      }

      reply.send({
        success: true,
        message: 'Token is valid',
        data: {
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            role: user.role
          }
        }
      });
    } catch (error) {
      console.error('Token verification error:', error);
      reply.status(500).send({
        success: false,
        message: 'Token verification failed',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  });
};

module.exports = authRoutes;
