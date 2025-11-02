const AssessmentService = require('../services/AssessmentService');
const { authenticate } = require('../middleware/auth-fastify');

const assessmentService = new AssessmentService();

// Assessment routes
const assessmentRoutes = async (fastify, options) => {
  
  // Start assessment session
  fastify.post('/start', {
    preHandler: [authenticate],
    schema: {
      body: {
        type: 'object',
        required: ['classNumbers', 'subjects'],
        properties: {
          classNumbers: { 
            type: 'array', 
            items: { type: 'number', minimum: 6, maximum: 12 },
            minItems: 1
          },
          subjects: { 
            type: 'array', 
            items: { type: 'string' },
            minItems: 1
          },
          totalQuestions: { type: 'number', minimum: 1, maximum: 50, default: 15 }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { classNumbers, subjects, totalQuestions = 15 } = request.body;
      const tutorId = request.user.tutorId;
      
      console.log('Assessment start request:', { tutorId, classNumbers, subjects, totalQuestions });
      console.log('Request user:', request.user);
      
      const session = await assessmentService.startAssessmentSession(
        tutorId,
        classNumbers,
        subjects,
        totalQuestions
      );
      
      reply.send({
        success: true,
        data: session
      });
    } catch (error) {
      console.error('Start assessment error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to start assessment',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  });

  // Submit assessment answer
  fastify.post('/submit-answer', {
    preHandler: [authenticate],
    schema: {
      body: {
        type: 'object',
        required: ['questionId', 'selectedAnswer', 'timeSpent'],
        properties: {
          questionId: { type: 'string' },
          selectedAnswer: { type: 'string' },
          timeSpent: { type: 'number', minimum: 0 },
          assessmentType: { 
            type: 'string', 
            enum: ['ONBOARDING', 'PERIODIC', 'SKILL_TEST'],
            default: 'ONBOARDING'
          }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { questionId, selectedAnswer, timeSpent, assessmentType = 'ONBOARDING' } = request.body;
      const tutorId = request.user.tutorId;
      
      const result = await assessmentService.submitAnswer(
        tutorId,
        questionId,
        selectedAnswer,
        timeSpent,
        assessmentType
      );
      
      reply.send({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Submit answer error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to submit answer',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  });

  // Complete assessment session
  fastify.post('/complete/:sessionId', {
    preHandler: [authenticate],
    schema: {
      params: {
        type: 'object',
        required: ['sessionId'],
        properties: {
          sessionId: { type: 'string', format: 'uuid' }
        }
      },
      body: {
        type: 'object',
        properties: {
          answers: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                questionId: { type: 'string' },
                selectedAnswer: { type: 'string' },
                timeSpent: { type: 'number' },
                isCorrect: { type: 'boolean' }
              },
              required: ['questionId', 'selectedAnswer', 'timeSpent', 'isCorrect']
            }
          }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { sessionId } = request.params;
      const { answers } = request.body || {};
      const tutorId = request.user.tutorId;
      
      console.log('Complete assessment request:', {
        sessionId,
        tutorId,
        answersCount: answers?.length || 0,
        answers: answers
      });
      
      const result = await assessmentService.completeAssessmentSession(sessionId, tutorId, answers);
      
      reply.send({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Complete assessment error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to complete assessment',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  });

  // Get assessment history
  fastify.get('/history', {
    preHandler: [authenticate]
  }, async (request, reply) => {
    try {
      const tutorId = request.user.tutorId;
      
      const history = await assessmentService.getAssessmentHistory(tutorId);
      
      console.log(`[Assessments] Returning ${history.length} assessment sessions for tutor ${tutorId}`);
      const responseData = {
        success: true,
        data: history || [],
        message: `Found ${history.length} assessment sessions`
      };
      console.log(`[Assessments] Response data size: ${JSON.stringify(responseData).length} bytes`);
      
      return reply
        .code(200)
        .type('application/json')
        .send(responseData);
    } catch (error) {
      console.error('Get assessment history error:', error);
      console.error('Error stack:', error.stack);
      const errorResponse = {
        success: false,
        message: 'Failed to get assessment history',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      };
      return reply
        .code(500)
        .type('application/json')
        .send(errorResponse);
    }
  });

  // Get assessment session details
  fastify.get('/session/:sessionId', {
    preHandler: [authenticate],
    schema: {
      params: {
        type: 'object',
        required: ['sessionId'],
        properties: {
          sessionId: { type: 'string', format: 'uuid' }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { sessionId } = request.params;
      const tutorId = request.user.tutorId;
      
      const session = await assessmentService.getAssessmentSession(sessionId, tutorId);
      
      reply.send({
        success: true,
        data: session
      });
    } catch (error) {
      console.error('Get assessment session error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get assessment session',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  });
};

module.exports = assessmentRoutes;
