const TutorProfileService = require('../../services/tutor/TutorProfileService');
const service = new TutorProfileService();

const tutorProfileController = {
  async getProfile(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const profile = await service.getProfile(tutorId);
      reply.send({ success: true, data: profile });
    } catch (error) {
      console.error('Get profile error:', error);
      reply.status(500).send({ success: false, message: 'Failed to get profile' });
    }
  },

  async updateProfile(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const profile = await service.updateProfile(tutorId, request.body || {});
      reply.send({ success: true, message: 'Profile updated', data: profile });
    } catch (error) {
      console.error('Update profile error:', error);
      reply.status(500).send({ success: false, message: 'Failed to update profile' });
    }
  },

  async updatePassword(request, reply) {
    try {
      const userId = request.user.id;
      const { newPasswordHash } = request.body || {};
      if (!newPasswordHash) return reply.status(400).send({ success: false, message: 'newPasswordHash required' });
      await service.updatePassword(userId, newPasswordHash);
      reply.send({ success: true, message: 'Password updated' });
    } catch (error) {
      console.error('Update password error:', error);
      reply.status(500).send({ success: false, message: 'Failed to update password' });
    }
  },

  async updatePayoutPreference(request, reply) {
    try {
      const tutorId = request.user.tutorId;
      const { payoutPreference } = request.body || {};
      if (!payoutPreference) return reply.status(400).send({ success: false, message: 'payoutPreference required' });
      const pref = await service.updatePayoutPreference(tutorId, payoutPreference);
      reply.send({ success: true, message: 'Payout preference updated', data: { payoutPreference: pref } });
    } catch (error) {
      console.error('Update payout preference error:', error);
      reply.status(500).send({ success: false, message: 'Failed to update payout preference' });
    }
  },
};

module.exports = tutorProfileController;


