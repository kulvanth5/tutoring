const TutorService = require('../../services/tutor/TutorService');
const { z } = require('zod');

const tutorService = new TutorService();

// Validation schemas
const registerSchema = z.object({
  phoneNumber: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number'),
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  subjects: z.array(z.string()).min(1, 'At least one subject is required'),
  classes: z.array(z.number().min(6).max(12)).min(1, 'At least one class is required'),
  qualifications: z.array(z.string()).min(1, 'At least one qualification is required'),
  hourlyRate: z.number().min(100, 'Hourly rate must be at least ₹100'),
  experienceYears: z.number().min(0).optional().default(0),
  bio: z.string().optional(),
  languages: z.array(z.string()).optional().default([]),
  currentOccupation: z.string().optional(),
  payoutPreference: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']).optional().default('WEEKLY')
});

const resendOtpSchema = z.object({
  phoneNumber: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number')
});

// Single registration endpoint
const register = async (request, reply) => {
  try {
    const registrationData = registerSchema.parse(request.body);
    
    const result = await tutorService.registerTutor(registrationData);
    
    if (result.success) {
      reply.status(201).send(result);
    } else {
      reply.status(400).send(result);
    }
    
  } catch (error) {
    console.error('Tutor registration error:', error);
    
    if (error instanceof z.ZodError) {
      return reply.status(400).send({
        success: false,
        message: 'Invalid request data',
        errors: error.errors
      });
    }
    
    reply.status(500).send({
      success: false,
      message: 'Registration failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Resend OTP
const resendOtp = async (request, reply) => {
  try {
    const { phoneNumber } = resendOtpSchema.parse(request.body);
    
    const result = await tutorService.resendOtp(phoneNumber);
    
    reply.send(result);
    
  } catch (error) {
    console.error('Resend OTP error:', error);
    
    if (error instanceof z.ZodError) {
      return reply.status(400).send({
        success: false,
        message: 'Invalid request data',
        errors: error.errors
      });
    }
    
    reply.status(500).send({
      success: false,
      message: 'Failed to resend OTP'
    });
  }
};

// Get tutor profile
const getProfile = async (request, reply) => {
  try {
    const tutorId = request.user.tutorId;
    
    const result = await tutorService.getProfile(tutorId);
    
    reply.send(result);
    
  } catch (error) {
    console.error('Get profile error:', error);
    reply.status(500).send({
      success: false,
      message: 'Failed to get profile'
    });
  }
};

// Update tutor profile
const updateProfile = async (request, reply) => {
  try {
    const tutorId = request.user.tutorId;
    const updateData = request.body;
    
    const result = await tutorService.updateProfile(tutorId, updateData);
    
    reply.send(result);
    
  } catch (error) {
    console.error('Update profile error:', error);
    reply.status(500).send({
      success: false,
      message: 'Failed to update profile'
    });
  }
};

// Get tutor status
const getStatus = async (request, reply) => {
  try {
    const tutorId = request.user.tutorId;
    
    const result = await tutorService.getStatus(tutorId);
    
    reply.send(result);
    
  } catch (error) {
    console.error('Get status error:', error);
    reply.status(500).send({
      success: false,
      message: 'Failed to get status'
    });
  }
};

// Admin: Approve tutor
const approveTutor = async (request, reply) => {
  try {
    const { tutorId } = request.params;
    
    const result = await tutorService.approveTutor(tutorId);
    
    reply.send(result);
    
  } catch (error) {
    console.error('Approve tutor error:', error);
    reply.status(500).send({
      success: false,
      message: 'Failed to approve tutor'
    });
  }
};

// Admin: Reject tutor
const rejectTutor = async (request, reply) => {
  try {
    const { tutorId } = request.params;
    const { reason } = request.body;
    
    const result = await tutorService.rejectTutor(tutorId, reason);
    
    reply.send(result);
    
  } catch (error) {
    console.error('Reject tutor error:', error);
    reply.status(500).send({
      success: false,
      message: 'Failed to reject tutor'
    });
  }
};

module.exports = {
  register,
  resendOtp,
  getProfile,
  updateProfile,
  getStatus,
  approveTutor,
  rejectTutor
};
