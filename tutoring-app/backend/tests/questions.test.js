const request = require('supertest');
const { fastify } = require('../src/app-fastify');

describe('Question API Endpoints', () => {
  let server;

  beforeAll(async () => {
    server = fastify;
    await server.ready();
  });

  afterAll(async () => {
    await server.close();
  });

  beforeEach(async () => {
    // Create test questions for different classes and subjects
    await testData.createQuestion({
      class_number: 10,
      subject: 'mathematics',
      topic: 'algebra',
      question_text: 'What is the value of x in 2x + 5 = 15?',
      options: ['3', '5', '7', '10'],
      correct_answer: '5',
      difficulty: 'EASY'
    });

    await testData.createQuestion({
      class_number: 10,
      subject: 'mathematics',
      topic: 'geometry',
      question_text: 'What is the area of a circle with radius 7cm?',
      options: ['154 cm²', '44 cm²', '22 cm²', '77 cm²'],
      correct_answer: '154 cm²',
      difficulty: 'MEDIUM'
    });

    await testData.createQuestion({
      class_number: 11,
      subject: 'physics',
      topic: 'mechanics',
      question_text: 'What is the unit of force?',
      options: ['Newton', 'Joule', 'Watt', 'Pascal'],
      correct_answer: 'Newton',
      difficulty: 'EASY'
    });

    await testData.createQuestion({
      class_number: 12,
      subject: 'chemistry',
      topic: 'organic',
      question_text: 'What is the molecular formula of methane?',
      options: ['CH₄', 'C₂H₆', 'C₃H₈', 'C₄H₁₀'],
      correct_answer: 'CH₄',
      difficulty: 'HARD'
    });
  });

  describe('GET /api/questions/random', () => {
    it('should get random questions successfully', async () => {
      const response = await request(server)
        .get('/api/questions/random')
        .query({
          classNumbers: '10',
          subjects: 'mathematics',
          count: 2
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.questions).toBeDefined();
      expect(Array.isArray(response.body.data.questions)).toBe(true);
      expect(response.body.data.questions.length).toBeLessThanOrEqual(2);
      
      // Verify question structure
      if (response.body.data.questions.length > 0) {
        const question = response.body.data.questions[0];
        expect(question.id).toBeDefined();
        expect(question.question_text).toBeDefined();
        expect(question.options).toBeDefined();
        expect(question.correct_answer).toBeDefined();
        expect(question.difficulty).toBeDefined();
        expect(question.topic).toBeDefined();
        expect(question.subject).toBeDefined();
        expect(question.class_number).toBeDefined();
      }
    });

    it('should get random questions with multiple classes', async () => {
      const response = await request(server)
        .get('/api/questions/random')
        .query({
          classNumbers: '10,11',
          subjects: 'mathematics,physics',
          count: 3
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.questions).toBeDefined();
      expect(Array.isArray(response.body.data.questions)).toBe(true);
      expect(response.body.data.questions.length).toBeLessThanOrEqual(3);
    });

    it('should filter by difficulty level', async () => {
      const response = await request(server)
        .get('/api/questions/random')
        .query({
          classNumbers: '10',
          subjects: 'mathematics',
          count: 5,
          difficulty: 'EASY'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.questions).toBeDefined();
      
      // Verify all questions have EASY difficulty
      response.body.data.questions.forEach(question => {
        expect(question.difficulty).toBe('EASY');
      });
    });

    it('should handle case when no questions match criteria', async () => {
      const response = await request(server)
        .get('/api/questions/random')
        .query({
          classNumbers: '99',
          subjects: 'nonexistent',
          count: 5
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.questions).toBeDefined();
      expect(response.body.data.questions.length).toBe(0);
    });

    it('should fail with missing required parameters', async () => {
      const response = await request(server)
        .get('/api/questions/random')
        .query({
          count: 5
          // Missing classNumbers and subjects
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
    });

    it('should fail with invalid count parameter', async () => {
      const response = await request(server)
        .get('/api/questions/random')
        .query({
          classNumbers: '10',
          subjects: 'mathematics',
          count: 100 // Too high
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
    });

    it('should fail with invalid difficulty parameter', async () => {
      const response = await request(server)
        .get('/api/questions/random')
        .query({
          classNumbers: '10',
          subjects: 'mathematics',
          count: 5,
          difficulty: 'INVALID'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
    });
  });

  describe('GET /api/questions/subjects', () => {
    it('should get available subjects successfully', async () => {
      const response = await request(server)
        .get('/api/questions/subjects')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.subjects).toBeDefined();
      expect(Array.isArray(response.body.data.subjects)).toBe(true);
      expect(response.body.data.subjects.length).toBeGreaterThan(0);
      
      // Verify expected subjects are present
      const subjects = response.body.data.subjects;
      expect(subjects).toContain('mathematics');
      expect(subjects).toContain('physics');
      expect(subjects).toContain('chemistry');
    });
  });

  describe('GET /api/questions/class-numbers', () => {
    it('should get available class numbers successfully', async () => {
      const response = await request(server)
        .get('/api/questions/class-numbers')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.classNumbers).toBeDefined();
      expect(Array.isArray(response.body.data.classNumbers)).toBe(true);
      expect(response.body.data.classNumbers.length).toBeGreaterThan(0);
      
      // Verify expected class numbers are present
      const classNumbers = response.body.data.classNumbers;
      expect(classNumbers).toContain(10);
      expect(classNumbers).toContain(11);
      expect(classNumbers).toContain(12);
    });
  });

  describe('GET /api/questions/stats', () => {
    it('should get question statistics successfully', async () => {
      const response = await request(server)
        .get('/api/questions/stats')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.stats).toBeDefined();
      expect(response.body.data.stats.totalQuestions).toBeDefined();
      expect(response.body.data.stats.statsByClass).toBeDefined();
      expect(response.body.data.stats.statsBySubject).toBeDefined();
      expect(response.body.data.stats.statsByDifficulty).toBeDefined();
      
      // Verify statistics structure
      const stats = response.body.data.stats;
      expect(typeof stats.totalQuestions).toBe('number');
      expect(Array.isArray(stats.statsByClass)).toBe(true);
      expect(Array.isArray(stats.statsBySubject)).toBe(true);
      expect(Array.isArray(stats.statsByDifficulty)).toBe(true);
    });
  });

  describe('Database Operations', () => {
    it('should create question with proper structure', async () => {
      const questionData = {
        class_number: 9,
        subject: 'biology',
        topic: 'cell_biology',
        question_text: 'What is the powerhouse of the cell?',
        options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi'],
        correct_answer: 'Mitochondria',
        difficulty: 'MEDIUM',
        explanation: 'Mitochondria produces ATP, the energy currency of the cell',
        tags: ['biology', 'cell', 'energy']
      };

      const question = await testPrisma.questions.create({
        data: questionData
      });

      expect(question.id).toBeDefined();
      expect(question.class_number).toBe(questionData.class_number);
      expect(question.subject).toBe(questionData.subject);
      expect(question.topic).toBe(questionData.topic);
      expect(question.question_text).toBe(questionData.question_text);
      expect(question.options).toEqual(questionData.options);
      expect(question.correct_answer).toBe(questionData.correct_answer);
      expect(question.difficulty).toBe(questionData.difficulty);
      expect(question.explanation).toBe(questionData.explanation);
      expect(question.tags).toEqual(questionData.tags);
      expect(question.is_active).toBe(true);
    });

    it('should query questions by class and subject', async () => {
      const questions = await testPrisma.questions.findMany({
        where: {
          class_number: 10,
          subject: 'mathematics',
          is_active: true
        }
      });

      expect(Array.isArray(questions)).toBe(true);
      questions.forEach(question => {
        expect(question.class_number).toBe(10);
        expect(question.subject).toBe('mathematics');
        expect(question.is_active).toBe(true);
      });
    });

    it('should query questions by difficulty', async () => {
      const easyQuestions = await testPrisma.questions.findMany({
        where: {
          difficulty: 'EASY',
          is_active: true
        }
      });

      expect(Array.isArray(easyQuestions)).toBe(true);
      easyQuestions.forEach(question => {
        expect(question.difficulty).toBe('EASY');
      });
    });

    it('should handle question updates', async () => {
      const question = await testData.createQuestion();
      
      const updatedQuestion = await testPrisma.questions.update({
        where: { id: question.id },
        data: {
          difficulty: 'HARD',
          explanation: 'Updated explanation',
          tags: ['updated', 'tags']
        }
      });

      expect(updatedQuestion.difficulty).toBe('HARD');
      expect(updatedQuestion.explanation).toBe('Updated explanation');
      expect(updatedQuestion.tags).toEqual(['updated', 'tags']);
    });

    it('should soft delete questions', async () => {
      const question = await testData.createQuestion();
      
      const deletedQuestion = await testPrisma.questions.update({
        where: { id: question.id },
        data: { is_active: false }
      });

      expect(deletedQuestion.is_active).toBe(false);
      
      // Verify question is not returned in active queries
      const activeQuestions = await testPrisma.questions.findMany({
        where: { is_active: true }
      });

      const deletedQuestionInResults = activeQuestions.find(q => q.id === question.id);
      expect(deletedQuestionInResults).toBeUndefined();
    });

    it('should maintain referential integrity with assessments', async () => {
      const user = await testData.createUser({ role: 'TUTOR' });
      const question = await testData.createQuestion();
      
      const assessment = await testPrisma.tutor_assessments.create({
        data: {
          tutor_id: user.id,
          question_id: question.id,
          selected_answer: '4',
          is_correct: true,
          time_spent: 30,
          assessment_type: 'ONBOARDING'
        }
      });

      expect(assessment.question_id).toBe(question.id);
      
      // Verify cascade delete behavior
      await testPrisma.questions.delete({
        where: { id: question.id }
      });

      // Assessment should still exist (no cascade delete)
      const remainingAssessment = await testPrisma.tutor_assessments.findUnique({
        where: { id: assessment.id }
      });
      
      expect(remainingAssessment).toBeTruthy();
    });
  });

  describe('Performance Tests', () => {
    it('should handle large number of questions efficiently', async () => {
      // Create multiple questions
      const promises = [];
      for (let i = 0; i < 50; i++) {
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
      
      await Promise.all(promises);

      const startTime = Date.now();
      
      const response = await request(server)
        .get('/api/questions/random')
        .query({
          classNumbers: '10',
          subjects: 'mathematics',
          count: 10
        })
        .expect(200);

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      expect(response.body.success).toBe(true);
      expect(responseTime).toBeLessThan(1000); // Should respond within 1 second
    });

    it('should handle concurrent requests efficiently', async () => {
      const promises = [];
      
      // Create 10 concurrent requests
      for (let i = 0; i < 10; i++) {
        promises.push(
          request(server)
            .get('/api/questions/random')
            .query({
              classNumbers: '10',
              subjects: 'mathematics',
              count: 5
            })
        );
      }

      const responses = await Promise.all(promises);
      
      // All requests should succeed
      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });
    });
  });
});
