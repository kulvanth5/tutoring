const { prisma } = require('../../config/prisma');

class TutorAnalyticsService {
  // Get comprehensive analytics summary
  async getSummary(tutorId) {
    try {
      // Get classes data
      const [totalClasses, completedClasses, upcomingClasses, cancelledClasses] = await Promise.all([
        prisma.class.count({ where: { tutorId } }),
        prisma.class.count({ where: { tutorId, status: 'completed' } }),
        prisma.class.count({ where: { tutorId, status: 'scheduled' } }),
        prisma.class.count({ where: { tutorId, status: 'cancelled' } }),
      ]);

      // Get payments data
      const earningsAggregate = await prisma.payment.aggregate({
        where: {
          tutorId,
          status: 'completed',
        },
        _sum: { amount: true },
      });

      // Get feedback data
      const [ratingAggregate, feedbackCount] = await Promise.all([
        prisma.feedback.aggregate({
          where: { tutorId },
          _avg: { rating: true },
        }),
        prisma.feedback.count({ where: { tutorId } }),
      ]);

      // Convert Prisma Decimal to number, handling null/undefined
      const totalEarningsValue = earningsAggregate._sum?.amount 
        ? Number(earningsAggregate._sum.amount) 
        : 0;
      const averageRatingValue = ratingAggregate._avg?.rating 
        ? Number(ratingAggregate._avg.rating) 
        : 0;
      const completionRate = totalClasses > 0 ? (completedClasses / totalClasses) * 100 : 0;

      // Get subject breakdown
      const subjectBreakdown = await this.getSubjectBreakdown(tutorId);

      // Debug logging
      console.log('Analytics Summary Debug:', {
        tutorId,
        totalEarningsRaw: earningsAggregate._sum?.amount,
        totalEarningsValue,
        totalEarningsFinal: parseFloat(totalEarningsValue.toFixed(2)),
        paymentsCount: await prisma.payment.count({ where: { tutorId, status: 'completed' } })
      });

      return {
        totalClasses,
        completedClasses,
        upcomingClasses,
        cancelledClasses,
        totalEarnings: parseFloat(totalEarningsValue.toFixed(2)),
        averageRating: parseFloat(averageRatingValue.toFixed(2)),
        totalFeedbacks: feedbackCount,
        completionRate: parseFloat(completionRate.toFixed(2)),
        subjectBreakdown,
      };
    } catch (error) {
      console.error('Error fetching analytics summary:', error);
      throw error;
    }
  }

  // Get analytics by subject
  async getBySubject(tutorId) {
    try {
      // Get tutor's classes grouped by subject
      const classes = await prisma.class.findMany({
        where: { tutorId, status: 'completed' },
        include: {
          student: true,
        },
      });

      // Group by subject
      const subjectMap = new Map();

      for (const classRecord of classes) {
        const subject = classRecord.subject;

        if (!subjectMap.has(subject)) {
          subjectMap.set(subject, {
            subject,
            classCount: 0,
            students: new Set(),
            earnings: 0,
            ratings: [],
          });
        }

        const subjectData = subjectMap.get(subject);
        subjectData.classCount++;
        if (classRecord.studentId) {
          subjectData.students.add(classRecord.studentId);
        }
      }

      // Calculate earnings per subject from payments
      const payments = await prisma.payment.findMany({
        where: {
          tutorId,
          status: 'completed',
          classId: { not: null },
        },
        include: { class: true },
      });

      for (const payment of payments) {
        if (payment.class && subjectMap.has(payment.class.subject)) {
          subjectMap.get(payment.class.subject).earnings += Number(payment.amount);
        }
      }

      // Get ratings per subject from feedback
      const feedbacks = await prisma.feedback.findMany({
        where: { tutorId },
        include: { class: true },
      });

      for (const feedback of feedbacks) {
        if (feedback.class && subjectMap.has(feedback.class.subject)) {
          subjectMap.get(feedback.class.subject).ratings.push(feedback.rating);
        }
      }

      // Format result
      return Array.from(subjectMap.values()).map(data => ({
        subject: data.subject,
        classCount: data.classCount,
        studentCount: data.students.size,
        earnings: Number(data.earnings.toFixed(2)),
        averageRating: data.ratings.length > 0
          ? Number((data.ratings.reduce((a, b) => a + b, 0) / data.ratings.length).toFixed(2))
          : 0,
        feedbackCount: data.ratings.length,
      }));
    } catch (error) {
      console.error('Error fetching analytics by subject:', error);
      throw error;
    }
  }

  // Get earnings breakdown
  async getEarningsBreakdown(tutorId, options = {}) {
    const { groupBy = 'subject', startDate, endDate } = options;

      const where = {
        tutorId,
        status: 'completed',
      };

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    try {
      const payments = await prisma.payment.findMany({
        where,
        include: {
          class: true,
          student: {
            include: {
              user: true,
            },
          },
        },
      });

      if (groupBy === 'subject') {
        return this._groupBySubject(payments);
      } else if (groupBy === 'student') {
        return this._groupByStudent(payments);
      } else if (groupBy === 'month') {
        return this._groupByMonth(payments);
      }

      return {};
    } catch (error) {
      console.error('Error fetching earnings breakdown:', error);
      throw error;
    }
  }

  // Get feedback analytics
  async getFeedbackAnalytics(tutorId, options = {}) {
    const { subject, limit = 20 } = options;

    const where = { tutorId };

    try {
      const feedbacks = await prisma.feedback.findMany({
        where,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          student: {
            include: {
              user: true,
            },
          },
          class: true,
        },
      });

      return feedbacks.map(feedback => ({
        id: feedback.id,
        rating: feedback.rating,
        feedbackText: feedback.feedbackText,
        studentName: feedback.student?.user
          ? `${feedback.student.user.firstName} ${feedback.student.user.lastName}`
          : 'Unknown',
        subject: feedback.class?.subject,
        createdAt: feedback.createdAt,
      }));
    } catch (error) {
      console.error('Error fetching feedback analytics:', error);
      throw error;
    }
  }

  // Helper methods
  async getSubjectBreakdown(tutorId) {
    return this.getBySubject(tutorId);
  }

  _groupBySubject(payments) {
    const groups = {};

    for (const payment of payments) {
      const subject = payment.class?.subject || 'Unknown';
      if (!groups[subject]) {
        groups[subject] = { subject, total: 0, count: 0 };
      }
      groups[subject].total += Number(payment.amount);
      groups[subject].count++;
    }

    return Object.values(groups);
  }

  _groupByStudent(payments) {
    const groups = {};

    for (const payment of payments) {
      const studentName = payment.student?.user
        ? `${payment.student.user.firstName} ${payment.student.user.lastName}`
        : 'Unknown';
      if (!groups[studentName]) {
        groups[studentName] = { studentName, total: 0, count: 0 };
      }
      groups[studentName].total += Number(payment.amount);
      groups[studentName].count++;
    }

    return Object.values(groups);
  }

  _groupByMonth(payments) {
    const groups = {};

    for (const payment of payments) {
      const month = payment.createdAt.toISOString().substring(0, 7); // YYYY-MM
      if (!groups[month]) {
        groups[month] = { month, total: 0, count: 0 };
      }
      groups[month].total += Number(payment.amount);
      groups[month].count++;
    }

    return Object.values(groups);
  }
}

module.exports = TutorAnalyticsService;

