const { prisma } = require('../../config/prisma');

class StudentAnalyticsService {
  // Get comprehensive analytics summary for student
  async getSummary(studentId) {
    try {
      // Get classes data
      const [totalClasses, completedClasses, upcomingClasses, cancelledClasses] = await Promise.all([
        prisma.class.count({ where: { studentId } }),
        prisma.class.count({ where: { studentId, status: 'completed' } }),
        prisma.class.count({ where: { studentId, status: 'scheduled' } }),
        prisma.class.count({ where: { studentId, status: 'cancelled' } }),
      ]);

      // Get payments data (spending)
      const spendingAggregate = await prisma.payment.aggregate({
        where: {
          studentId,
          status: 'completed',
        },
        _sum: { amount: true },
      });

      // Get feedback data (ratings given by student/guardian)
      const [ratingAggregate, feedbackCount] = await Promise.all([
        prisma.feedback.aggregate({
          where: { studentId },
          _avg: { rating: true },
        }),
        prisma.feedback.count({ where: { studentId } }),
      ]);

      // Convert Prisma Decimal to number, handling null/undefined
      const totalSpendingValue = spendingAggregate._sum?.amount 
        ? Number(spendingAggregate._sum.amount) 
        : 0;
      const averageRatingValue = ratingAggregate._avg?.rating 
        ? Number(ratingAggregate._avg.rating) 
        : 0;
      const completionRate = totalClasses > 0 ? (completedClasses / totalClasses) * 100 : 0;

      // Get subject breakdown
      const subjectBreakdown = await this.getSubjectBreakdown(studentId);

      // Debug logging
      console.log('Student Analytics Summary Debug:', {
        studentId,
        totalSpendingRaw: spendingAggregate._sum?.amount,
        totalSpendingValue,
        totalSpendingFinal: parseFloat(totalSpendingValue.toFixed(2)),
        paymentsCount: await prisma.payment.count({ where: { studentId, status: 'completed' } })
      });

      return {
        totalClasses,
        completedClasses,
        upcomingClasses,
        cancelledClasses,
        totalSpending: parseFloat(totalSpendingValue.toFixed(2)),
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
  async getBySubject(studentId) {
    try {
      // Get student's classes grouped by subject
      const classes = await prisma.class.findMany({
        where: { studentId, status: 'completed' },
        include: {
          tutor: { include: { user: true } },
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
            tutors: new Set(),
            spending: 0,
            ratings: [],
          });
        }

        const subjectData = subjectMap.get(subject);
        subjectData.classCount++;
        if (classRecord.tutorId) {
          subjectData.tutors.add(classRecord.tutorId);
        }
      }

      // Calculate spending per subject from payments
      const payments = await prisma.payment.findMany({
        where: {
          studentId,
          status: 'completed',
          classId: { not: null },
        },
        include: { class: true },
      });

      for (const payment of payments) {
        if (payment.class && subjectMap.has(payment.class.subject)) {
          subjectMap.get(payment.class.subject).spending += Number(payment.amount);
        }
      }

      // Get ratings per subject from feedback
      const feedbacks = await prisma.feedback.findMany({
        where: { studentId },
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
        tutorCount: data.tutors.size,
        spending: Number(data.spending.toFixed(2)),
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

  // Get spending breakdown
  async getSpendingBreakdown(studentId, options = {}) {
    const { groupBy = 'subject', startDate, endDate } = options;

      const where = {
        studentId,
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
          tutor: {
            include: {
              user: true,
            },
          },
        },
      });

      if (groupBy === 'subject') {
        return this._groupBySubject(payments);
      } else if (groupBy === 'tutor') {
        return this._groupByTutor(payments);
      } else if (groupBy === 'month') {
        return this._groupByMonth(payments);
      }

      return {};
    } catch (error) {
      console.error('Error fetching spending breakdown:', error);
      throw error;
    }
  }

  // Helper methods
  async getSubjectBreakdown(studentId) {
    return this.getBySubject(studentId);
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

  _groupByTutor(payments) {
    const groups = {};

    for (const payment of payments) {
      const tutorName = payment.tutor?.user
        ? `${payment.tutor.user.firstName} ${payment.tutor.user.lastName}`
        : 'Unknown';
      if (!groups[tutorName]) {
        groups[tutorName] = { tutorName, total: 0, count: 0 };
      }
      groups[tutorName].total += Number(payment.amount);
      groups[tutorName].count++;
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

module.exports = StudentAnalyticsService;

