const { prisma } = require('../../config/prisma');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class TutorService {
  
  /**
   * Complete tutor registration in one step
   * @param {Object} registrationData - All registration data
   * @returns {Promise<Object>} Registration result
   */
  async registerTutor(registrationData) {
    try {
      const {
        phoneNumber,
        firstName,
        lastName,
        email,
        password,
        subjects,
        classes,
        qualifications,
        hourlyRate,
        experienceYears,
        bio,
        languages,
        currentOccupation,
        payoutPreference
      } = registrationData;

      // Check if phone number is already registered
      const existingPhone = await prisma.user.findFirst({
        where: {
          phone: phoneNumber,
          role: 'tutor'
        }
      });
      
      if (existingPhone) {
        return {
          success: false,
          message: 'Phone number already registered as tutor'
        };
      }

      // Check if email is already registered
      const existingEmail = await prisma.user.findFirst({
        where: {
          email: email.toLowerCase(),
          role: 'tutor'
        }
      });
      
      if (existingEmail) {
        return {
          success: false,
          message: 'Email already registered as tutor'
        };
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, 12);
      
      // Create user and tutor profile in a transaction
      const result = await prisma.$transaction(async (tx) => {
        // Create user account
        const user = await tx.user.create({
          data: {
            email: email.toLowerCase(),
            passwordHash,
            role: 'tutor',
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            phone: phoneNumber,
            isVerified: false // Will be verified after OTP
          }
        });
        
        // Create tutor profile
        const tutor = await tx.tutor.create({
          data: {
            userId: user.id,
            qualifications,
            subjects,
            hourlyRate: parseFloat(hourlyRate),
            experienceYears: parseInt(experienceYears) || 0,
            bio: bio || '',
            availabilitySchedule: {},
            rating: 0.00,
            totalClasses: 0
          }
        });
        
        // Create tutor onboarding record
        const tutorOnboarding = await tx.tutorOnboarding.create({
          data: {
            tutorId: tutor.id,
            onboardingStatus: 'PENDING',
            languages: languages || [],
            currentOccupation: currentOccupation || '',
            payoutPreference: payoutPreference || 'WEEKLY',
            isProfileComplete: true
          }
        });

        return { user, tutor, tutorOnboarding };
      });

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: result.user.id, 
          tutorId: result.tutor.id,
          email: result.user.email, 
          role: result.user.role 
        },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '7d' }
      );

      return {
        success: true,
        message: 'Tutor registered successfully',
        data: {
          user: {
            id: result.user.id,
            email: result.user.email,
            firstName: result.user.firstName,
            lastName: result.user.lastName,
            phone: result.user.phone,
            role: result.user.role,
            isVerified: result.user.isVerified
          },
          tutor: {
            id: result.tutor.id,
            subjects: result.tutor.subjects,
            qualifications: result.tutor.qualifications,
            hourlyRate: result.tutor.hourlyRate,
            experienceYears: result.tutor.experienceYears,
            bio: result.tutor.bio
          },
          tutorOnboarding: {
            id: result.tutorOnboarding.id,
            onboardingStatus: result.tutorOnboarding.onboardingStatus,
            isProfileComplete: result.tutorOnboarding.isProfileComplete
          },
          token
        }
      };
      
    } catch (error) {
      console.error('Error registering tutor:', error);
      return {
        success: false,
        message: 'Failed to register tutor'
      };
    }
  }
  
  /**
   * Resend OTP for phone verification
   * @param {string} phoneNumber - Phone number
   * @returns {Promise<Object>} Resend result
   */
  async resendOtp(phoneNumber) {
    try {
      // Generate OTP
      const OtpService = require('./OtpService');
      const otpService = new OtpService();
      const otpResult = await otpService.generateOtp(phoneNumber, 'TUTOR_REGISTRATION');
      
      return {
        success: true,
        message: 'OTP sent successfully',
        data: otpResult
      };
      
    } catch (error) {
      console.error('Error resending OTP:', error);
      return {
        success: false,
        message: 'Failed to resend OTP'
      };
    }
  }
  
  /**
   * Get tutor profile
   * @param {string} tutorId - Tutor ID
   * @returns {Promise<Object>} Profile data
   */
  async getProfile(tutorId) {
    try {
      const tutor = await prisma.tutor.findUnique({
        where: { id: tutorId },
        include: {
          user: true,
          tutorOnboarding: true
        }
      });
      
      if (!tutor) {
        return {
          success: false,
          message: 'Tutor not found'
        };
      }
      
      return {
        success: true,
        data: {
          tutor: {
            id: tutor.id,
            subjects: tutor.subjects,
            qualifications: tutor.qualifications,
            hourlyRate: tutor.hourlyRate,
            experienceYears: tutor.experienceYears,
            bio: tutor.bio,
            rating: tutor.rating,
            totalClasses: tutor.totalClasses
          },
          user: {
            id: tutor.user.id,
            firstName: tutor.user.firstName,
            lastName: tutor.user.lastName,
            email: tutor.user.email,
            phone: tutor.user.phone,
            isVerified: tutor.user.isVerified
          },
          onboarding: {
            onboardingStatus: tutor.tutorOnboarding?.onboardingStatus,
            isProfileComplete: tutor.tutorOnboarding?.isProfileComplete,
            languages: tutor.tutorOnboarding?.languages,
            currentOccupation: tutor.tutorOnboarding?.currentOccupation,
            payoutPreference: tutor.tutorOnboarding?.payoutPreference
          }
        }
      };
      
    } catch (error) {
      console.error('Error getting profile:', error);
      throw new Error('Failed to get profile');
    }
  }
  
  /**
   * Update tutor profile
   * @param {string} tutorId - Tutor ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} Update result
   */
  async updateProfile(tutorId, updateData) {
    try {
      const tutor = await prisma.tutor.update({
        where: { id: tutorId },
        data: {
          subjects: updateData.subjects,
          qualifications: updateData.qualifications,
          hourlyRate: updateData.hourlyRate,
          experienceYears: updateData.experienceYears,
          bio: updateData.bio
        },
        include: {
          user: true,
          tutorOnboarding: true
        }
      });
      
      // Update onboarding data if provided
      if (updateData.languages || updateData.currentOccupation || updateData.payoutPreference) {
        await prisma.tutorOnboarding.update({
          where: { tutorId },
          data: {
            languages: updateData.languages,
            currentOccupation: updateData.currentOccupation,
            payoutPreference: updateData.payoutPreference
          }
        });
      }
      
      return {
        success: true,
        message: 'Profile updated successfully',
        data: {
          tutor: {
            id: tutor.id,
            subjects: tutor.subjects,
            qualifications: tutor.qualifications,
            hourlyRate: tutor.hourlyRate,
            experienceYears: tutor.experienceYears,
            bio: tutor.bio
          }
        }
      };
      
    } catch (error) {
      console.error('Error updating profile:', error);
      throw new Error('Failed to update profile');
    }
  }
  
  /**
   * Get tutor status
   * @param {string} tutorId - Tutor ID
   * @returns {Promise<Object>} Status data
   */
  async getStatus(tutorId) {
    try {
      const tutor = await prisma.tutor.findUnique({
        where: { id: tutorId },
        include: {
          user: true,
          tutorOnboarding: true
        }
      });
      
      if (!tutor) {
        return {
          success: false,
          message: 'Tutor not found'
        };
      }
      
      return {
        success: true,
        data: {
          onboardingStatus: tutor.tutorOnboarding?.onboardingStatus,
          isProfileComplete: tutor.tutorOnboarding?.isProfileComplete,
          isVerified: tutor.user.isVerified,
          totalClasses: tutor.totalClasses,
          rating: tutor.rating
        }
      };
      
    } catch (error) {
      console.error('Error getting status:', error);
      throw new Error('Failed to get status');
    }
  }
  
  /**
   * Approve tutor (admin function)
   * @param {string} tutorId - Tutor ID
   * @returns {Promise<Object>} Approval result
   */
  async approveTutor(tutorId) {
    try {
      const tutorOnboarding = await prisma.tutorOnboarding.update({
        where: { tutorId },
        data: {
          onboardingStatus: 'APPROVED'
        }
      });
      
      return {
        success: true,
        message: 'Tutor approved successfully',
        data: {
          onboardingStatus: tutorOnboarding.onboardingStatus
        }
      };
      
    } catch (error) {
      console.error('Error approving tutor:', error);
      throw new Error('Failed to approve tutor');
    }
  }
  
  /**
   * Reject tutor (admin function)
   * @param {string} tutorId - Tutor ID
   * @param {string} reason - Rejection reason
   * @returns {Promise<Object>} Rejection result
   */
  async rejectTutor(tutorId, reason) {
    try {
      const tutorOnboarding = await prisma.tutorOnboarding.update({
        where: { tutorId },
        data: {
          onboardingStatus: 'REJECTED'
        }
      });
      
      return {
        success: true,
        message: 'Tutor rejected',
        data: {
          onboardingStatus: tutorOnboarding.onboardingStatus,
          reason
        }
      };
      
    } catch (error) {
      console.error('Error rejecting tutor:', error);
      throw new Error('Failed to reject tutor');
    }
  }
}

module.exports = TutorService;
