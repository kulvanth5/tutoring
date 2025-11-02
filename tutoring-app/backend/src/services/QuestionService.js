const { prisma } = require('../config/prisma');

class QuestionService {
  constructor() {}
  
  /**
   * Get random questions for tutor assessment
   * @param {number} classNumber - Class number (6-12)
   * @param {string[]} subjects - Array of subjects
   * @param {number} count - Number of questions to return (default: 15)
   * @param {string} difficulty - Difficulty level (optional)
   * @returns {Promise<Array>} Array of questions
   */
  async getRandomQuestions(classNumbers, subjects, count = 15, difficulty = null) {
    try {
      const whereClause = {
        classNumber: { in: classNumbers.map(Number) },
        subject: { in: subjects },
        isActive: true
      };
      
      if (difficulty) {
        whereClause.difficulty = difficulty;
      }
      
      const questions = await prisma.question.findMany({
        where: whereClause,
        select: {
          id: true,
          questionText: true,
          options: true,
          correctAnswer: true,
          difficulty: true,
          topic: true,
          subject: true,
          classNumber: true
        }
      });
      
      // Shuffle and return random selection
      const shuffled = this.shuffleArray(questions);
      return shuffled.slice(0, count);
      
    } catch (error) {
      console.error('Error getting random questions:', error);
      throw error;
    }
  }
  
  /**
   * Get questions by specific criteria
   * @param {Object} filters - Filter criteria
   * @returns {Promise<Array>} Array of questions
   */
  async getQuestions(filters = {}) {
    try {
      const whereClause = {
        isActive: true,
        ...filters
      };
      
      return await this.getPrisma().question.findMany({
        where: whereClause,
        select: {
          id: true,
          questionText: true,
          options: true,
          correctAnswer: true,
          difficulty: true,
          topic: true,
          subject: true,
          classNumber: true,
          explanation: true,
          tags: true
        }
      });
      
    } catch (error) {
      console.error('Error getting questions:', error);
      throw error;
    }
  }
  
  /**
   * Get question statistics
   * @returns {Promise<Object>} Statistics object
   */
  async getQuestionStats() {
    try {
      const totalQuestions = await this.getPrisma().question.count({
        where: { isActive: true }
      });
      
      const statsByClass = await this.getPrisma().question.groupBy({
        by: ['classNumber'],
        where: { isActive: true },
        _count: { id: true }
      });
      
      const statsBySubject = await this.getPrisma().question.groupBy({
        by: ['subject'],
        where: { isActive: true },
        _count: { id: true }
      });
      
      const statsByDifficulty = await this.getPrisma().question.groupBy({
        by: ['difficulty'],
        where: { isActive: true },
        _count: { id: true }
      });
      
      return {
        totalQuestions,
        byClass: statsByClass,
        bySubject: statsBySubject,
        byDifficulty: statsByDifficulty
      };
      
    } catch (error) {
      console.error('Error getting question stats:', error);
      throw error;
    }
  }
  
  /**
   * Create a new assessment session
   * @param {string} tutorId - Tutor ID
   * @param {number[]} classNumbers - Array of class numbers
   * @param {string[]} subjects - Array of subjects
   * @param {number} totalQuestions - Total number of questions
   * @returns {Promise<Object>} Assessment session
   */
  async createAssessmentSession(tutorId, classNumbers, subjects, totalQuestions) {
    try {
      return await this.getPrisma().assessmentSession.create({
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
      
    } catch (error) {
      console.error('Error creating assessment session:', error);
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
      const question = await this.getPrisma().question.findUnique({
        where: { id: questionId },
        select: { correctAnswer: true }
      });
      
      if (!question) {
        throw new Error('Question not found');
      }
      
      const isCorrect = selectedAnswer === question.correctAnswer;
      
      // Create assessment record
      const assessment = await this.getPrisma().tutorAssessment.create({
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
   * @returns {Promise<Object>} Completed session with score
   */
  async completeAssessmentSession(sessionId) {
    try {
      const session = await this.getPrisma().assessmentSession.findUnique({
        where: { id: sessionId },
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
        throw new Error('Assessment session not found');
      }
      
      // Calculate score
      const totalQuestions = session.totalQuestions;
      const correctAnswers = session.tutor.tutorAssessments.filter(a => a.isCorrect).length;
      const score = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
      
      // Update session
      const updatedSession = await this.getPrisma().assessmentSession.update({
        where: { id: sessionId },
        data: {
          correctAnswers,
          score: score.toFixed(2),
          status: 'COMPLETED',
          completedAt: new Date()
        }
      });
      
      return updatedSession;
      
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
  async getTutorAssessmentHistory(tutorId) {
    try {
      return await this.getPrisma().assessmentSession.findMany({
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
      
    } catch (error) {
      console.error('Error getting tutor assessment history:', error);
      throw error;
    }
  }
  
  /**
   * Get available subjects from questions
   * @returns {Promise<Array>} Array of unique subjects
   */
  async getAvailableSubjects() {
    try {
      const subjects = await this.getPrisma().question.findMany({
        where: { isActive: true },
        select: { subject: true },
        distinct: ['subject'],
        orderBy: { subject: 'asc' }
      });
      
      return subjects.map(item => item.subject);
    } catch (error) {
      console.error('Error getting available subjects:', error);
      throw error;
    }
  }

  /**
   * Get available class numbers from questions
   * @returns {Promise<Array>} Array of unique class numbers
   */
  async getAvailableClassNumbers() {
    try {
      const classNumbers = await this.getPrisma().question.findMany({
        where: { isActive: true },
        select: { classNumber: true },
        distinct: ['classNumber'],
        orderBy: { classNumber: 'asc' }
      });
      
      return classNumbers.map(item => item.classNumber);
    } catch (error) {
      console.error('Error getting available class numbers:', error);
      throw error;
    }
  }

  /**
   * Shuffle array using Fisher-Yates algorithm
   * @param {Array} array - Array to shuffle
   * @returns {Array} Shuffled array
   */
  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}

module.exports = QuestionService;
