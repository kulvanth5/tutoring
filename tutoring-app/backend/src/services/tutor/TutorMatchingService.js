const { prisma } = require('../../config/prisma');

class TutorMatchingService {
  async findMatchingStudents(tutorId, options = {}) {
    const { subject, classNumber, minRating, maxRate, limit = 20, offset = 0 } = options;

    // Load tutor profile for context
    const tutor = await prisma.tutor.findUnique({ where: { id: tutorId } });
    if (!tutor) return [];

    const where = {};
    // Filter by subject only if explicitly provided in query
    // For exploration, we want to show all students but score them based on match
    if (subject) {
      where.subjectsNeeded = { has: subject };
    }
    // Note: We removed the automatic filtering by tutor.subjects to allow exploration
    // Students are still scored based on subject overlap (see scoring logic below)

    // Optional grade/class filter (stored as string in schema)
    if (classNumber) {
      where.gradeLevel = String(classNumber);
    }

    // Basic query - show all students (or filtered by subject/class if specified)
    // Include students with user accounts (they should all have users, but be defensive)
    const whereClause = {
      ...where,
      // Only show students with user accounts for better data quality
      userId: { not: null }
    };

    console.log(`[MatchingService] Querying students with where:`, JSON.stringify(whereClause, null, 2));
    
    let students;
    try {
      students = await prisma.student.findMany({
        where: whereClause,
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: true,
          payments: true,
          classes: true,
        },
      });
    } catch (dbError) {
      console.error('[MatchingService] Database error:', dbError);
      throw dbError;
    }

    console.log(`[MatchingService] Found ${students.length} students`);

    // Score function: subject overlap + tutor rating boost + past activity
    const tutorSubjects = new Set(tutor.subjects || []);
    const tutorRate = Number(tutor.hourlyRate || 0);

    const scored = students.map((s) => {
      const overlap = (s.subjectsNeeded || []).filter((subj) => tutorSubjects.has(subj)).length;
      const activity = (s.classes || []).length * 0.1 + (s.payments || []).length * 0.2;
      const ratingBoost = Number(tutor.rating || 0) * 0.2;

      // Rate preference: if maxRate provided and tutor rate exceeds, reduce score
      const ratePenalty = maxRate && tutorRate > Number(maxRate) ? -1 : 0;

      const score = overlap * 2 + activity + ratingBoost + ratePenalty;

      return {
        id: s.id,
        userId: s.userId,
        name: s.user ? `${s.user.firstName} ${s.user.lastName}` : 'Unknown',
        gradeLevel: s.gradeLevel,
        subjectsNeeded: s.subjectsNeeded || [],
        preferredSchedule: s.preferredSchedule || {},
        recentClasses: (s.classes || []).slice(0, 3).map((c) => ({ id: c.id, subject: c.subject, status: c.status })),
        score: Number(score.toFixed(2)),
      };
    });

    // Sort by score desc
    scored.sort((a, b) => b.score - a.score);
    return scored;
  }

  async likeStudent(tutorId, studentId) {
    // Use notifications as lightweight like event to student user
    const student = await prisma.student.findUnique({ where: { id: studentId }, include: { user: true } });
    if (!student || !student.userId) return null;

    const tutor = await prisma.tutor.findUnique({ where: { id: tutorId }, include: { user: true } });

    const notification = await prisma.notification.create({
      data: {
        userId: student.userId,
        title: 'Tutor liked your profile',
        message: tutor && tutor.user ? `${tutor.user.firstName} ${tutor.user.lastName} showed interest.` : 'A tutor showed interest.',
        type: 'SYSTEM',
        relatedId: tutorId,
        relatedType: 'TUTOR_LIKE',
      },
    });
    return notification;
  }

  async pingStudent(tutorId, studentId) {
    const student = await prisma.student.findUnique({ where: { id: studentId }, include: { user: true } });
    if (!student || !student.userId) return null;

    const notification = await prisma.notification.create({
      data: {
        userId: student.userId,
        title: 'New tutoring request',
        message: 'A tutor pinged you to connect for classes.',
        type: 'REMINDER',
        relatedId: tutorId,
        relatedType: 'TUTOR_PING',
      },
    });
    return notification;
  }
}

module.exports = TutorMatchingService;


