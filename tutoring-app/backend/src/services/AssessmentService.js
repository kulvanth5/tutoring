const { prisma } = require('../config/prisma');

class AssessmentService {
  constructor() {}
  
  /**
   * Start a new assessment session
   * @param {string} tutorId - Tutor ID
   * @param {number[]} classNumbers - Array of class numbers
   * @param {string[]} subjects - Array of subjects
   * @param {number} totalQuestions - Total number of questions
   * @returns {Promise<Object>} Assessment session
   */
  async startAssessmentSession(tutorId, classNumbers, subjects, totalQuestions) {
    try {
      console.log('AssessmentService - tutorId:', tutorId);
      console.log('AssessmentService - tutorId type:', typeof tutorId);
      
      // Check if tutor exists
      const tutor = await prisma.tutor.findUnique({
        where: { id: tutorId },
        include: { user: true }
      });
      
      if (!tutor) {
        throw new Error('Tutor not found');
      }

      // Create assessment session
      const session = await prisma.assessmentSession.create({
        data: {
          tutorId: tutorId,
          classNumbers: classNumbers,
          subjects: subjects,
          totalQuestions: totalQuestions,
          correctAnswers: 0,
          score: 0.00,
          status: 'IN_PROGRESS',
          startedAt: new Date()
        }
      });
      
      return session;
      
    } catch (error) {
      console.error('Error starting assessment session:', error);
      throw error;
    }
  }
  
  /**
   * Submit an answer for assessment
   * @param {string} tutorId - Tutor ID
   * @param {string} questionId - Question ID
   * @param {string} selectedAnswer - Selected answer
   * @param {number} timeSpent - Time spent in seconds
   * @param {string} assessmentType - Type of assessment
   * @returns {Promise<Object>} Assessment result
   */
  async submitAnswer(tutorId, questionId, selectedAnswer, timeSpent, assessmentType = 'ONBOARDING') {
    try {
      // Get the question to check correct answer
      const question = await prisma.question.findUnique({
        where: { id: questionId },
        select: { correctAnswer: true }
      });
      
      if (!question) {
        throw new Error('Question not found');
      }
      
      const isCorrect = selectedAnswer.toLowerCase() === question.correctAnswer.toLowerCase();
      
      // Create assessment record
      const assessment = await prisma.tutorAssessment.create({
        data: {
          tutorId,
          questionId,
          selectedAnswer,
          isCorrect,
          timeSpent,
          assessmentType
        }
      });
      
      return {
        ...assessment,
        correctAnswer: question.correctAnswer
      };
      
    } catch (error) {
      console.error('Error submitting answer:', error);
      throw error;
    }
  }
  
  /**
   * Complete assessment session
   * @param {string} sessionId - Session ID
   * @param {string} tutorId - Tutor ID (for security)
   * @param {Array} answers - Array of answers from frontend
   * @returns {Promise<Object>} Completed session with score
   */
  async completeAssessmentSession(sessionId, tutorId, answers = []) {
    try {
      console.log('AssessmentService.completeAssessmentSession called with:', {
        sessionId,
        tutorId,
        answersCount: answers?.length || 0
      });

      // Verify session belongs to tutor
      const session = await prisma.assessmentSession.findFirst({
        where: { 
          id: sessionId,
          tutorId: tutorId
        },
        include: {
          tutor: {
            include: {
              tutorAssessments: {
                where: {
                  assessmentType: 'ONBOARDING'
                }
              }
            }
          }
        }
      });
      
      if (!session) {
        throw new Error('Assessment session not found or access denied');
      }

      // If answers are provided, create assessment records
      if (answers && answers.length > 0) {
        console.log('Creating assessment records for answers:', answers);
        
        for (const answer of answers) {
          // Get the question to verify the correct answer
          const question = await prisma.question.findUnique({
            where: { id: answer.questionId },
            select: { correctAnswer: true }
          });
          
          if (!question) {
            console.warn(`Question not found for ID: ${answer.questionId}`);
            continue;
          }
          
          // Verify the answer against the database (don't trust frontend)
          const isCorrect = answer.selectedAnswer.toLowerCase() === question.correctAnswer.toLowerCase();
          
          await prisma.tutorAssessment.create({
            data: {
              tutorId,
              questionId: answer.questionId,
              selectedAnswer: answer.selectedAnswer,
              isCorrect: isCorrect,
              timeSpent: answer.timeSpent,
              assessmentType: 'ONBOARDING'
            }
          });
        }
      }
      
      // Calculate score based on recent assessments
      const recentAssessments = await prisma.tutorAssessment.findMany({
        where: {
          tutorId: tutorId,
          assessmentType: 'ONBOARDING',
          createdAt: {
            gte: session.startedAt
          }
        }
      });
      
      // Use actual number of questions answered, not session totalQuestions
      const actualQuestionsAnswered = recentAssessments.length;
      const correctAnswers = recentAssessments.filter(a => a.isCorrect).length;
      const score = actualQuestionsAnswered > 0 ? (correctAnswers / actualQuestionsAnswered) * 100 : 0;
      
      console.log('Assessment scoring:', {
        actualQuestionsAnswered,
        correctAnswers,
        score,
        recentAssessmentsCount: recentAssessments.length
      });
      
      // Update session
      const updatedSession = await prisma.assessmentSession.update({
        where: { id: sessionId },
        data: {
          correctAnswers,
          score: parseFloat(score.toFixed(2)),
          status: 'COMPLETED',
          completedAt: new Date()
        }
      });
      
      // Update tutor onboarding status based on score
      const passingScore = 50; // 50% passing score for testing with 2 questions
      const onboardingStatus = score >= passingScore ? 'COMPLETED' : 'ASSESSMENT_FAILED';
      
      await prisma.tutorOnboarding.update({
        where: { tutorId: tutorId },
        data: {
          assessmentScore: parseFloat(score.toFixed(2)),
          assessmentAttempts: {
            increment: 1
          },
          onboardingStatus: onboardingStatus
        }
      });
      
      return {
        ...updatedSession,
        passingScore,
        passed: score >= passingScore
      };
      
    } catch (error) {
      console.error('Error completing assessment session:', error);
      throw error;
    }
  }
  
  /**
   * Get tutor assessment history
   * @param {string} tutorId - Tutor ID
   * @returns {Promise<Array>} Assessment sessions
   */
  async getAssessmentHistory(tutorId) {
    try {
      console.log('AssessmentService - Fetching assessment history for tutor:', tutorId);
      const sessions = await prisma.assessmentSession.findMany({
        where: { tutorId },
        orderBy: { createdAt: 'desc' },
        include: {
          tutor: {
            select: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                  email: true
                }
              }
            }
          }
        }
      });
      
      console.log(`AssessmentService - Found ${sessions.length} assessment sessions`);
      
      // Format sessions for frontend - serialize dates and convert Decimal types
      return sessions.map(session => ({
        id: session.id,
        tutorId: session.tutorId,
        score: session.score ? Number(session.score) : null,
        totalQuestions: session.totalQuestions,
        status: session.status,
        startedAt: session.startedAt ? session.startedAt.toISOString() : null,
        completedAt: session.completedAt ? session.completedAt.toISOString() : null,
        createdAt: session.createdAt.toISOString(),
        updatedAt: session.updatedAt ? session.updatedAt.toISOString() : null,
        tutor: session.tutor ? {
          user: session.tutor.user
        } : null,
      }));
      
    } catch (error) {
      console.error('Error getting tutor assessment history:', error);
      throw error;
    }
  }

  /**
   * Get assessment session details
   * @param {string} sessionId - Session ID
   * @param {string} tutorId - Tutor ID (for security)
   * @returns {Promise<Object>} Assessment session with details
   */
  async getAssessmentSession(sessionId, tutorId) {
    try {
      const session = await prisma.assessmentSession.findFirst({
        where: { 
          id: sessionId,
          tutorId: tutorId
        },
        include: {
          tutor: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                  email: true
                }
              }
            }
          }
        }
      });
      
      if (!session) {
        throw new Error('Assessment session not found or access denied');
      }
      
      return session;
      
    } catch (error) {
      console.error('Error getting assessment session:', error);
      throw error;
    }
  }
}

module.exports = AssessmentService;
