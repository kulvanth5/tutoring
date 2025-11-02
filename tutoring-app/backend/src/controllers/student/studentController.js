const Student = require('../../models/student/StudentPrisma');
const User = require('../../models/UserPrisma');

class StudentController {
  // Student registration endpoint
  static async register(request, reply) {
    try {
      const {
        phone_number,
        first_name,
        last_name,
        email,
        password,
        grade_level,
        payment_preferences
      } = request.body;

      // Validate required fields
      if (!phone_number || !first_name || !last_name || !email || !password) {
        return reply.status(400).send({
          success: false,
          message: 'Phone number, name, email, and password are required'
        });
      }


      // Check if user already exists
      const User = require('../models/UserPrisma');
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return reply.status(409).send({
          success: false,
          message: 'User with this email already exists'
        });
      }

      // Create user account
      const bcrypt = require('bcryptjs');
      const passwordHash = await bcrypt.hash(password, 12);
      
      const user = await User.create({
        email: email.trim().toLowerCase(),
        passwordHash,
        firstName: first_name.trim(),
        lastName: last_name.trim(),
        phone: phone_number.trim(),
        role: 'STUDENT'
      });

      // Create student profile
      const student = await Student.create({
        userId: user.id,
        gradeLevel: grade_level || '',
        subjectsNeeded: [], // Will be updated later
        learningGoals: '',
        preferredSchedule: {},
        guardianId: null
      });

      // Generate JWT token
      const jwt = require('jsonwebtoken');
      const config = require('../config/environment');
      const token = jwt.sign(
        { 
          id: user.id, 
          email: user.email, 
          role: user.role 
        },
        config.JWT.SECRET,
        { expiresIn: config.JWT.EXPIRES_IN }
      );

      reply.status(201).send({
        success: true,
        message: 'Student registered successfully',
        data: {
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            role: user.role
          },
          student: {
            id: student.id,
            gradeLevel: student.gradeLevel,
            school: student.school,
            geographicLocation: student.geographicLocation,
            paymentPreferences: student.paymentPreferences
          },
          token
        }
      });
    } catch (error) {
      console.error('Student registration error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to register student',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Create student profile
  static async createProfile(req, res) {
    try {
      const userId = request.user.id;
      const { 
        grade_level, 
        subjects_needed, 
        learning_goals, 
        preferred_schedule, 
        guardian_id,
        school,
        geographic_location,
        payment_preferences
      } = request.body;

      // Check if student profile already exists
      const existingStudent = await Student.findByUserId(userId);
      if (existingStudent) {
        return reply.status(409).json({
          success: false,
          message: 'Student profile already exists'
        });
      }

      // Validate required fields
      if (!subjects_needed || !Array.isArray(subjects_needed) || subjects_needed.length === 0) {
        return reply.status(400).json({
          success: false,
          message: 'At least one subject is required'
        });
      }

      if (!school || school.trim() === '') {
        return reply.status(400).json({
          success: false,
          message: 'School name is required'
        });
      }

      if (!geographic_location || geographic_location.trim() === '') {
        return reply.status(400).json({
          success: false,
          message: 'Geographic location is required'
        });
      }

      // Create student profile
      const student = await Student.create({
        userId: userId,
        gradeLevel: grade_level || '',
        subjectsNeeded: subjects_needed,
        learningGoals: learning_goals || '',
        preferredSchedule: preferred_schedule || {},
        guardianId: guardian_id || null,
        school: school.trim(),
        geographicLocation: geographic_location.trim(),
        paymentPreferences: payment_preferences || {}
      });

      // Get student profile with user data
      const studentProfile = await student.getProfileWithUser();

      reply.status(201).json({
        success: true,
        message: 'Student profile created successfully',
        data: {
          student: studentProfile
        }
      });
    } catch (error) {
      console.error('Create student profile error:', error);
      reply.status(500).json({
        success: false,
        message: 'Failed to create student profile',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Get student profile
  static async getProfile(req, res) {
    try {
      const userId = request.user.id;
      
      const student = await Student.findByUserId(userId);
      if (!student) {
        return reply.status(404).json({
          success: false,
          message: 'Student profile not found'
        });
      }

      const studentProfile = await student.getProfileWithUser();
      const statistics = await student.getStatistics();

      reply.send({
        success: true,
        data: {
          student: studentProfile,
          statistics
        }
      });
    } catch (error) {
      console.error('Get student profile error:', error);
      reply.status(500).json({
        success: false,
        message: 'Failed to get student profile',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Update student profile
  static async updateProfile(req, res) {
    try {
      const userId = request.user.id;
      const { 
        grade_level, 
        subjects_needed, 
        learning_goals, 
        preferred_schedule, 
        guardian_id,
        school,
        geographic_location,
        payment_preferences
      } = request.body;

      const student = await Student.findByUserId(userId);
      if (!student) {
        return reply.status(404).json({
          success: false,
          message: 'Student profile not found'
        });
      }

      // Prepare update data
      const updateData = {};
      
      if (grade_level !== undefined) {
        updateData.gradeLevel = grade_level;
      }

      if (subjects_needed !== undefined) {
        if (!Array.isArray(subjects_needed) || subjects_needed.length === 0) {
          return reply.status(400).json({
            success: false,
            message: 'At least one subject is required'
          });
        }
        updateData.subjectsNeeded = subjects_needed;
      }

      if (learning_goals !== undefined) {
        updateData.learningGoals = learning_goals;
      }

      if (preferred_schedule !== undefined) {
        updateData.preferredSchedule = preferred_schedule;
      }

      if (guardian_id !== undefined) {
        updateData.guardianId = guardian_id;
      }

      if (school !== undefined) {
        if (school.trim() === '') {
          return reply.status(400).json({
            success: false,
            message: 'School name cannot be empty'
          });
        }
        updateData.school = school.trim();
      }

      if (geographic_location !== undefined) {
        if (geographic_location.trim() === '') {
          return reply.status(400).json({
            success: false,
            message: 'Geographic location cannot be empty'
          });
        }
        updateData.geographicLocation = geographic_location.trim();
      }

      if (payment_preferences !== undefined) {
        updateData.paymentPreferences = payment_preferences;
      }

      // Update student profile
      const updatedStudent = await student.update(updateData);
      const studentProfile = await updatedStudent.getProfileWithUser();

      reply.send({
        success: true,
        message: 'Student profile updated successfully',
        data: {
          student: studentProfile
        }
      });
    } catch (error) {
      console.error('Update student profile error:', error);
      reply.status(500).json({
        success: false,
        message: 'Failed to update student profile',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Get all students (for tutors to browse)
  static async getAllStudents(req, res) {
    try {
      const { 
        page = 1, 
        limit = 20, 
        grade_level, 
        subjects_needed 
      } = request.query;

      const offset = (parseInt(page) - 1) * parseInt(limit);
      
      const filters = {};
      
      if (grade_level) {
        filters.grade_level = grade_level;
      }
      
      if (subjects_needed) {
        filters.subjects_needed = Array.isArray(subjects_needed) ? subjects_needed : [subjects_needed];
      }

      const students = await Student.findAll(parseInt(limit), offset, filters);

      reply.send({
        success: true,
        data: {
          students,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: students.length
          }
        }
      });
    } catch (error) {
      console.error('Get all students error:', error);
      reply.status(500).json({
        success: false,
        message: 'Failed to get students',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Get student by ID (public profile)
  static async getStudentById(req, res) {
    try {
      const { studentId } = request.params;

      const student = await Student.findById(studentId);
      if (!student) {
        return reply.status(404).json({
          success: false,
          message: 'Student not found'
        });
      }

      const studentProfile = await student.getProfileWithUser();
      const statistics = await student.getStatistics();

      // Remove sensitive information for public profile
      delete studentProfile.email;
      delete studentProfile.phone;

      reply.send({
        success: true,
        data: {
          student: studentProfile,
          statistics
        }
      });
    } catch (error) {
      console.error('Get student by ID error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get student',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Get recommended tutors for student
  static async getRecommendedTutors(req, res) {
    try {
      const userId = request.user.id;
      const { limit = 10 } = request.query;

      const student = await Student.findByUserId(userId);
      if (!student) {
        return reply.status(404).json({
          success: false,
          message: 'Student profile not found'
        });
      }

      const tutors = await Student.getRecommendedTutors(student.id, parseInt(limit));

      reply.send({
        success: true,
        data: {
          tutors
        }
      });
    } catch (error) {
      console.error('Get recommended tutors error:', error);
      reply.status(500).json({
        success: false,
        message: 'Failed to get recommended tutors',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Search tutors
  static async searchTutors(req, res) {
    try {
      const { 
        page = 1, 
        limit = 20, 
        subjects, 
        minRate, 
        maxRate, 
        minExperience,
        searchTerm 
      } = request.query;

      const offset = (parseInt(page) - 1) * parseInt(limit);
      
      const criteria = {};
      
      if (subjects) {
        criteria.subjects = Array.isArray(subjects) ? subjects : [subjects];
      }
      
      if (minRate) {
        criteria.minRate = parseFloat(minRate);
      }
      
      if (maxRate) {
        criteria.maxRate = parseFloat(maxRate);
      }
      
      if (minExperience) {
        criteria.minExperience = parseInt(minExperience);
      }

      if (searchTerm) {
        criteria.searchTerm = searchTerm;
      }

      const tutors = await Student.searchTutors(criteria, parseInt(limit), offset);

      reply.send({
        success: true,
        data: {
          tutors,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: tutors.length
          }
        }
      });
    } catch (error) {
      console.error('Search tutors error:', error);
      reply.status(500).json({
        success: false,
        message: 'Failed to search tutors',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Delete student profile
  static async deleteProfile(req, res) {
    try {
      const userId = request.user.id;

      const student = await Student.findByUserId(userId);
      if (!student) {
        return reply.status(404).json({
          success: false,
          message: 'Student profile not found'
        });
      }

      // Delete student profile
      const db = require('../config/testDatabaseConfig');
      await db.query('DELETE FROM students WHERE id = ?', [student.id]);

      reply.send({
        success: true,
        message: 'Student profile deleted successfully'
      });
    } catch (error) {
      console.error('Delete student profile error:', error);
      reply.status(500).json({
        success: false,
        message: 'Failed to delete student profile',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Get available grade levels
  static async getGradeLevels(req, res) {
    try {
      const gradeLevels = [
        'Pre-K',
        'Kindergarten',
        '1st Grade',
        '2nd Grade',
        '3rd Grade',
        '4th Grade',
        '5th Grade',
        '6th Grade',
        '7th Grade',
        '8th Grade',
        '9th Grade',
        '10th Grade',
        '11th Grade',
        '12th Grade',
        'College Freshman',
        'College Sophomore',
        'College Junior',
        'College Senior',
        'Graduate Student',
        'Adult Learner'
      ];

      reply.send({
        success: true,
        data: {
          gradeLevels
        }
      });
    } catch (error) {
      console.error('Get grade levels error:', error);
      reply.status(500).json({
        success: false,
        message: 'Failed to get grade levels',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Get learning goal templates
  static async getLearningGoalTemplates(req, res) {
    try {
      const templates = [
        'Improve grades in specific subjects',
        'Prepare for standardized tests (SAT, ACT, etc.)',
        'Catch up on missed coursework',
        'Get ahead in advanced topics',
        'Develop study skills and time management',
        'Prepare for college applications',
        'Learn new skills or hobbies',
        'Build confidence in learning',
        'Address learning difficulties',
        'Maintain current performance level'
      ];

      reply.send({
        success: true,
        data: {
          templates
        }
      });
    } catch (error) {
      console.error('Get learning goal templates error:', error);
      reply.status(500).json({
        success: false,
        message: 'Failed to get learning goal templates',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Get available schools (mock data for now)
  static async getAvailableSchools(req, reply) {
    try {
      const schools = [
        'Delhi Public School',
        'Kendriya Vidyalaya',
        'Army Public School',
        'St. Xavier\'s School',
        'Modern School',
        'DPS International',
        'Ryan International School',
        'Amity International School',
        'The Heritage School',
        'Vasant Valley School',
        'Springdales School',
        'Loreto Convent',
        'St. Stephen\'s School',
        'Bluebells School',
        'Mount Carmel School',
        'Tagore International School',
        'Bal Bharati Public School',
        'Apeejay School',
        'GD Goenka Public School',
        'Manav Rachna International School'
      ];

      reply.send({
        success: true,
        data: {
          schools: schools.sort()
        }
      });
    } catch (error) {
      console.error('Get available schools error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get available schools',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Get available geographic locations (mock data for now)
  static async getAvailableLocations(req, reply) {
    try {
      const locations = [
        'New Delhi',
        'Mumbai',
        'Bangalore',
        'Chennai',
        'Kolkata',
        'Hyderabad',
        'Pune',
        'Ahmedabad',
        'Jaipur',
        'Lucknow',
        'Kanpur',
        'Nagpur',
        'Indore',
        'Thane',
        'Bhopal',
        'Visakhapatnam',
        'Pimpri-Chinchwad',
        'Patna',
        'Vadodara',
        'Ghaziabad',
        'Ludhiana',
        'Agra',
        'Nashik',
        'Faridabad',
        'Meerut',
        'Rajkot',
        'Kalyan-Dombivali',
        'Vasai-Virar',
        'Varanasi',
        'Srinagar'
      ];

      reply.send({
        success: true,
        data: {
          locations: locations.sort()
        }
      });
    } catch (error) {
      console.error('Get available locations error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get available locations',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // Get payment preference options
  static async getPaymentPreferences(req, reply) {
    try {
      const preferences = [
        {
          id: 'razorpay',
          name: 'Razorpay',
          description: 'Pay using UPI, cards, net banking',
          supportedMethods: ['UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Wallet']
        },
        {
          id: 'paytm',
          name: 'Paytm',
          description: 'Pay using Paytm wallet or UPI',
          supportedMethods: ['Paytm Wallet', 'UPI', 'Credit Card', 'Debit Card']
        },
        {
          id: 'phonepe',
          name: 'PhonePe',
          description: 'Pay using PhonePe UPI',
          supportedMethods: ['UPI', 'Credit Card', 'Debit Card']
        },
        {
          id: 'google_pay',
          name: 'Google Pay',
          description: 'Pay using Google Pay UPI',
          supportedMethods: ['UPI', 'Credit Card', 'Debit Card']
        },
        {
          id: 'bank_transfer',
          name: 'Bank Transfer',
          description: 'Direct bank transfer',
          supportedMethods: ['NEFT', 'RTGS', 'IMPS']
        }
      ];

      reply.send({
        success: true,
        data: {
          preferences
        }
      });
    } catch (error) {
      console.error('Get payment preferences error:', error);
      reply.status(500).send({
        success: false,
        message: 'Failed to get payment preferences',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }
}

module.exports = StudentController;
