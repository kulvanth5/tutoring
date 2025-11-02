const jwt = require('jsonwebtoken');
const UserPrisma = require('../models/UserPrisma');
const config = require('../config/environment');

// Generate JWT token
const generateToken = (userId, userType) => {
  return jwt.sign(
    { userId, userType },
    config.JWT.SECRET,
    { expiresIn: config.JWT.EXPIRES_IN }
  );
};

// Generate refresh token
const generateRefreshToken = (userId) => {
  return jwt.sign(
    { userId },
    config.JWT.SECRET,
    { expiresIn: config.JWT.REFRESH_EXPIRES_IN }
  );
};

// Verify JWT token
const verifyToken = (token) => {
  try {
    return jwt.verify(token, config.JWT.SECRET);
  } catch (error) {
    return null;
  }
};

// Fastify-compatible authentication middleware
const authenticate = async (request, reply) => {
  try {
    const authHeader = request.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({
        success: false,
        message: 'Access token required'
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    const decoded = verifyToken(token);

    if (!decoded) {
      return reply.status(401).send({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    console.log('JWT decoded:', decoded);

    const user = await UserPrisma.findById(decoded.userId);
    
    if (!user) {
      return reply.status(401).send({
        success: false,
        message: 'User not found'
      });
    }

    // Fetch role-specific profile
    let tutorId = null;
    let studentId = null;

    if (user.role === 'tutor') {
      const Tutor = require('../models/tutor/TutorPrisma');
      const tutor = await Tutor.findByUserId(user.id);
      tutorId = tutor?.id || null;
    } else if (user.role === 'student') {
      const Student = require('../models/student/StudentPrisma');
      const student = await Student.findByUserId(user.id);
      studentId = student?.id || null;
    }

    // Add user info to request object
    request.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      tutorId,
      studentId
    };

    console.log('Request user object:', request.user);

  } catch (error) {
    console.error('Authentication error:', error);
    return reply.status(500).send({
      success: false,
      message: 'Authentication failed'
    });
  }
};

module.exports = {
  generateToken,
  generateRefreshToken,
  verifyToken,
  authenticate
};
