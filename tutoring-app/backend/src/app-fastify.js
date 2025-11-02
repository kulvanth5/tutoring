const fastify = require('fastify')({ 
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'warn' : 'info'
  },
  keepAliveTimeout: 30000,
  requestTimeout: 30000
});

// Register plugins
const registerPlugins = async () => {
  // CORS - Allow all origins in development, specific origins in production
  await fastify.register(require('@fastify/cors'), {
    origin: process.env.NODE_ENV === 'production'
      ? [
          'http://localhost:3001',
          'http://127.0.0.1:3001',
          'http://localhost:8080',
          'http://127.0.0.1:8080',
        ]
      : true, // Allow all origins in development
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin', 'X-Requested-With', 'Access-Control-Allow-Origin']
  });

  // Security headers
  await fastify.register(require('@fastify/helmet'), {
    contentSecurityPolicy: false
  });

  // Rate limiting
  await fastify.register(require('@fastify/rate-limit'), {
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    timeWindow: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000 // 15 minutes
  });

  // Compression
  await fastify.register(require('@fastify/compress'), {
    threshold: 1024, // Compress responses larger than 1KB
    encodings: ['gzip', 'deflate']
  });

  // Multipart support for file uploads
  await fastify.register(require('@fastify/multipart'), {
    limits: {
      fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880 // 5MB
    }
  });

};

// Register routes
const registerRoutes = async () => {
  // Health check
  fastify.get('/health', async (request, reply) => {
    return {
      success: true,
      message: 'Tutoring App API is running',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    };
  });

  // Import and register API routes
  const authRoutes = require('./routes/auth-fastify');
  const questionRoutes = require('./routes/questionRoutes');
  const assessmentRoutes = require('./routes/assessmentRoutes');
  const tutorRoutes = require('./routes/tutor/tutorRoutes');
  const tutorClassesRoutes = require('./routes/tutor/tutorClassesRoutes');
  const tutorPaymentsRoutes = require('./routes/tutor/tutorPaymentsRoutes');
  const tutorProfileRoutes = require('./routes/tutor/tutorProfileRoutes');
  const tutorMatchingRoutes = require('./routes/tutor/tutorMatchingRoutes');
  const tutorAnalyticsRoutes = require('./routes/tutor/tutorAnalyticsRoutes');
  const tutorMessageRoutes = require('./routes/tutor/tutorMessageRoutes');
  const studentRoutes = require('./routes/student/studentRoutes');
  const studentClassesRoutes = require('./routes/student/studentClassesRoutes');
  const studentPaymentsRoutes = require('./routes/student/studentPaymentsRoutes');
  const studentAnalyticsRoutes = require('./routes/student/studentAnalyticsRoutes');
  // const guardianRoutes = require('./routes/guardians');
  // const feedbackRoutes = require('./routes/feedbacks');
  // const notificationRoutes = require('./routes/notifications');
  // const adminRoutes = require('./routes/admin');

  // Register routes with Fastify
  await fastify.register(authRoutes, { prefix: '/api/auth' });
  await fastify.register(questionRoutes, { prefix: '/api/questions' });
  await fastify.register(assessmentRoutes, { prefix: '/api/assessments' });
  await fastify.register(tutorRoutes, { prefix: '/api/tutor' });
  await fastify.register(tutorClassesRoutes, { prefix: '/api/tutor' });
  await fastify.register(tutorPaymentsRoutes, { prefix: '/api/tutor' });
  await fastify.register(tutorAnalyticsRoutes, { prefix: '/api/tutor' });
  await fastify.register(tutorProfileRoutes, { prefix: '/api/tutor' });
  await fastify.register(tutorMatchingRoutes, { prefix: '/api/tutor' });
  await fastify.register(tutorMessageRoutes, { prefix: '/api/tutor' });
  await fastify.register(studentRoutes, { prefix: '/api/students' });
  await fastify.register(studentClassesRoutes, { prefix: '/api/students' });
  await fastify.register(studentPaymentsRoutes, { prefix: '/api/students' });
  await fastify.register(studentAnalyticsRoutes, { prefix: '/api/students' });
  // await fastify.register(guardianRoutes, { prefix: '/api/guardians' });
  // await fastify.register(feedbackRoutes, { prefix: '/api/feedbacks' });
  // await fastify.register(notificationRoutes, { prefix: '/api/notifications' });
  // await fastify.register(adminRoutes, { prefix: '/api/admin' });
};

// Error handler
fastify.setErrorHandler((error, request, reply) => {
  fastify.log.error(error);
  
  // Handle validation errors
  if (error.validation) {
    return reply.status(400).send({
      success: false,
      message: 'Validation failed',
      errors: error.validation.map(err => err.message)
    });
  }

  // Handle JWT errors
  if (error.code === 'FST_JWT_NO_AUTHORIZATION_IN_HEADER') {
    return reply.status(401).send({
      success: false,
      message: 'Authorization token required'
    });
  }

  if (error.code === 'FST_JWT_AUTHORIZATION_TOKEN_INVALID') {
    return reply.status(401).send({
      success: false,
      message: 'Invalid authorization token'
    });
  }

  // Default error response
  const statusCode = error.statusCode || 500;
  reply.status(statusCode).send({
    success: false,
    message: error.message || 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.stack : undefined
  });
});

// 404 handler
fastify.setNotFoundHandler((request, reply) => {
  reply.status(404).send({
    success: false,
    message: 'Route not found',
    path: request.url
  });
});

module.exports = {
  fastify,
  registerPlugins,
  registerRoutes
};
