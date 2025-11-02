const { prisma } = require('../../config/prisma');
const crypto = require('crypto');

class OtpService {
  
  /**
   * Generate and send OTP for phone verification
   * @param {string} phoneNumber - Phone number to verify
   * @param {string} purpose - Purpose of OTP (TUTOR_REGISTRATION, etc.)
   * @returns {Promise<Object>} OTP details
   */
  async generateOtp(phoneNumber, purpose = 'TUTOR_REGISTRATION') {
    try {
      // Generate 6-digit OTP
      const otpCode = crypto.randomInt(100000, 999999).toString();
      
      // Set expiration time (5 minutes from now)
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
      
      // Invalidate any existing OTPs for this phone number and purpose
      await prisma.otpVerification.updateMany({
        where: {
          phoneNumber,
          purpose: purpose,
          isUsed: false
        },
        data: {
          isUsed: true
        }
      });
      
      // Create new OTP record
      const otpRecord = await prisma.otpVerification.create({
        data: {
          phoneNumber,
          otpCode,
          purpose: purpose,
          expiresAt
        }
      });
      
      // In production, you would send SMS here
      // For now, we'll just log it
      console.log(`OTP for ${phoneNumber}: ${otpCode}`);
      
      return {
        success: true,
        otpId: otpRecord.id,
        expiresAt: otpRecord.expiresAt,
        // In development, return OTP for testing
        otpCode: process.env.NODE_ENV === 'development' ? otpCode : undefined
      };
      
    } catch (error) {
      console.error('Error generating OTP:', error);
      throw new Error('Failed to generate OTP');
    }
  }
  
  /**
   * Verify OTP code
   * @param {string} phoneNumber - Phone number
   * @param {string} otpCode - OTP code to verify
   * @param {string} purpose - Purpose of OTP
   * @returns {Promise<Object>} Verification result
   */
  async verifyOtp(phoneNumber, otpCode, purpose = 'TUTOR_REGISTRATION') {
    try {
      // Find valid OTP record
      const otpRecord = await prisma.otpVerification.findFirst({
        where: {
          phoneNumber,
          otpCode,
          purpose,
          isUsed: false,
          expiresAt: {
            gt: new Date()
          }
        }
      });
      
      if (!otpRecord) {
        return {
          success: false,
          message: 'Invalid or expired OTP'
        };
      }
      
      // Mark OTP as used
      await prisma.otpVerification.update({
        where: { id: otpRecord.id },
        data: { isUsed: true }
      });
      
      return {
        success: true,
        message: 'OTP verified successfully'
      };
      
    } catch (error) {
      console.error('Error verifying OTP:', error);
      throw new Error('Failed to verify OTP');
    }
  }
  
  /**
   * Check if phone number is already verified for tutor registration
   * @param {string} phoneNumber - Phone number to check
   * @returns {Promise<boolean>} Whether phone is verified
   */
  async isPhoneVerified(phoneNumber) {
    try {
      const verifiedOtp = await prisma.otpVerification.findFirst({
        where: {
          phoneNumber,
          purpose: 'TUTOR_REGISTRATION',
          isUsed: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      });
      
      return !!verifiedOtp;
      
    } catch (error) {
      console.error('Error checking phone verification:', error);
      return false;
    }
  }
  
  /**
   * Resend OTP (with rate limiting)
   * @param {string} phoneNumber - Phone number
   * @param {string} purpose - Purpose of OTP
   * @returns {Promise<Object>} Resend result
   */
  async resendOtp(phoneNumber, purpose = 'TUTOR_REGISTRATION') {
    try {
      // Check rate limiting (max 3 OTPs per phone per hour)
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const recentOtps = await prisma.otpVerification.count({
        where: {
          phoneNumber,
          purpose,
          createdAt: {
            gte: oneHourAgo
          }
        }
      });
      
      if (recentOtps >= 3) {
        return {
          success: false,
          message: 'Too many OTP requests. Please try again later.'
        };
      }
      
      // Generate new OTP
      return await this.generateOtp(phoneNumber, purpose);
      
    } catch (error) {
      console.error('Error resending OTP:', error);
      throw new Error('Failed to resend OTP');
    }
  }
  
  /**
   * Clean up expired OTPs (should be run periodically)
   */
  async cleanupExpiredOtps() {
    try {
      const result = await prisma.otpVerification.deleteMany({
        where: {
          expiresAt: {
            lt: new Date()
          }
        }
      });
      
      console.log(`Cleaned up ${result.count} expired OTPs`);
      return result.count;
      
    } catch (error) {
      console.error('Error cleaning up expired OTPs:', error);
      throw error;
    }
  }
}

module.exports = OtpService;
