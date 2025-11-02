const QuestionService = require('../services/QuestionService');

const questionService = new QuestionService();

// Question routes
const questionRoutes = async (fastify, options) => {
  // Get random questions for assessment
  fastify.get('/random', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          classNumbers: { type: 'string' },
          subjects: { type: 'string' },
          count: { type: 'integer', minimum: 1, maximum: 50, default: 15 },
          difficulty: { type: 'string', enum: ['EASY', 'MEDIUM', 'HARD'] }
        },
        required: ['classNumbers', 'subjects']
      }
    }
  }, async (request, reply) => {
    try {
      const { classNumbers, subjects, count = 15, difficulty } = request.query;
      
      console.log('Questions API request:', { classNumbers, subjects, count, difficulty });
      
      const classNumbersArray = classNumbers.split(',').map(Number);
      const subjectsArray = subjects.split(',');
      
      const questions = await questionService.getRandomQuestions(
        classNumbersArray,
        subjectsArray,
        parseInt(count),
        difficulty
      );
      
      console.log('Questions found:', questions.length);
      
      const response = {
        success: true,
        data: {
          questions,
          count: questions.length
        }
      };
      
      console.log('Sending response with', questions.length, 'questions');
      
      try {
        reply.send(response);
        console.log('Response sent successfully');
      } catch (sendError) {
        console.error('Error sending response:', sendError);
        reply.status(500).send({
          success: false,
          message: 'Failed to send response',
          error: sendError.message
        });
      }
    } catch (error) {
      console.error('Get random questions error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get questions',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  });

  // Get available subjects
  fastify.get('/subjects', async (request, reply) => {
    try {
      const subjects = await questionService.getAvailableSubjects();
      
      reply.send({
        success: true,
        data: {
          subjects
        }
      });
    } catch (error) {
      console.error('Get subjects error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get subjects',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  });

  // Get available class numbers
  fastify.get('/class-numbers', async (request, reply) => {
    try {
      const classNumbers = await questionService.getAvailableClassNumbers();
      
      reply.send({
        success: true,
        data: {
          classNumbers
        }
      });
    } catch (error) {
      console.error('Get class numbers error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get class numbers',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  });
};

module.exports = questionRoutes;
