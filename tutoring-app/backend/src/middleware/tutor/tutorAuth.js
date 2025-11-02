const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Middleware to ensure user is a tutor and has tutor profile
 */
const requireTutor = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    // Find tutor profile
    const tutor = await prisma.tutor.findUnique({
      where: { userId },
      include: { user: true }
    });
    
    if (!tutor) {
      return res.status(403).json({
        success: false,
        message: 'Tutor profile not found'
      });
    }
    
    // Add tutor info to request
    req.user.tutorId = tutor.id;
    req.user.tutor = tutor;
    
    next();
    
  } catch (error) {
    console.error('Require tutor middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication error'
    });
  }
};

/**
 * Middleware to check tutor onboarding status
 */
const requireOnboardingStatus = (allowedStatuses) => {
  return async (req, res, next) => {
    try {
      const tutor = req.user.tutor;
      
      if (!allowedStatuses.includes(tutor.onboardingStatus)) {
        return res.status(403).json({
          success: false,
          message: `Onboarding status must be one of: ${allowedStatuses.join(', ')}`,
          currentStatus: tutor.onboardingStatus
        });
      }
      
      next();
      
    } catch (error) {
      console.error('Onboarding status middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'Authentication error'
      });
    }
  };
};

/**
 * Middleware to check if tutor is approved
 */
const requireApprovedTutor = async (req, res, next) => {
  try {
    const tutor = req.user.tutor;
    
    if (tutor.onboardingStatus !== 'APPROVED') {
      return res.status(403).json({
        success: false,
        message: 'Tutor must be approved to access this resource',
        onboardingStatus: tutor.onboardingStatus
      });
    }
    
    next();
    
  } catch (error) {
    console.error('Approved tutor middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication error'
    });
  }
};

/**
 * Middleware to check if tutor has completed profile
 */
const requireCompleteProfile = async (req, res, next) => {
  try {
    const tutor = req.user.tutor;
    
    if (!tutor.isProfileComplete) {
      return res.status(403).json({
        success: false,
        message: 'Tutor profile must be complete to access this resource'
      });
    }
    
    next();
    
  } catch (error) {
    console.error('Complete profile middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication error'
    });
  }
};

module.exports = {
  requireTutor,
  requireOnboardingStatus,
  requireApprovedTutor,
  requireCompleteProfile
};
