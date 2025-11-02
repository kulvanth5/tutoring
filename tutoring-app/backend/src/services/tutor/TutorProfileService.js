const { prisma } = require('../../config/prisma');

class TutorProfileService {
  async getProfile(tutorId) {
    const tutor = await prisma.tutor.findUnique({
      where: { id: tutorId },
      include: { user: true },
    });
    if (!tutor) return null;
    return {
      id: tutor.id,
      userId: tutor.userId,
      firstName: tutor.user?.firstName,
      lastName: tutor.user?.lastName,
      email: tutor.user?.email,
      bio: tutor.bio,
      hourlyRate: Number(tutor.hourlyRate || 0),
      subjects: tutor.subjects || [],
      payoutPreference: tutor.tutorOnboarding?.payoutPreference || 'WEEKLY',
      rating: tutor.rating ? Number(tutor.rating) : 0,
    };
  }

  async updateProfile(tutorId, data) {
    const { firstName, lastName, bio, hourlyRate, subjects } = data;
    const updateData = {};
    if (bio !== undefined) updateData.bio = bio;
    if (hourlyRate !== undefined) updateData.hourlyRate = parseFloat(hourlyRate);
    if (subjects !== undefined) updateData.subjects = subjects;

    const updated = await prisma.tutor.update({
      where: { id: tutorId },
      data: updateData,
      include: { user: true },
    });

    if (firstName || lastName) {
      await prisma.user.update({
        where: { id: updated.userId },
        data: {
          ...(firstName ? { firstName } : {}),
          ...(lastName ? { lastName } : {}),
        },
      });
    }

    return this.getProfile(tutorId);
  }

  async updatePassword(userId, newPasswordHash) {
    const updated = await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash },
    });
    return !!updated;
  }

  async updatePayoutPreference(tutorId, payoutPreference) {
    const onboarding = await prisma.tutorOnboarding.upsert({
      where: { tutorId },
      update: { payoutPreference },
      create: { tutorId, payoutPreference },
    });
    return onboarding.payoutPreference;
  }
}

module.exports = TutorProfileService;


