const { prisma } = require('../../config/prisma');

class TutorPaymentsService {
  // Get payments for tutor
  async getPayments(tutorId, options = {}) {
    const { status, limit = 50, offset = 0 } = options;

    const where = { tutorId };

    if (status) {
      const normalized = String(status).toLowerCase();
      // Accept both lowercase and uppercase variants from seed data
      where.status = { in: [normalized, normalized.toUpperCase()] };
    }

    try {
      console.log('TutorPaymentsService - Fetching payments:', { tutorId, status, limit, offset });
      const payments = await prisma.payment.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { createdAt: 'desc' },
        include: {
          student: { include: { user: true } },
          class: true,
        },
      });
      console.log(`TutorPaymentsService - Found ${payments.length} payments`);

      return payments.map(payment => ({
        id: payment.id,
        classId: payment.classId,
        studentId: payment.studentId,
        studentName: payment.student?.user
          ? `${payment.student.user.firstName} ${payment.student.user.lastName}`
          : 'Unknown',
        amount: payment.amount ? Number(payment.amount) : 0,
        currency: payment.currency || 'INR',
        status: payment.status,
        paymentMethod: payment.paymentMethod || 'razorpay',
        razorpayPaymentId: payment.razorpayPaymentId,
        razorpayOrderId: payment.razorpayOrderId,
        refundAmount: payment.refundAmount ? Number(payment.refundAmount) : null,
        refundReason: payment.refundReason,
        paymentNotes: payment.paymentNotes,
        createdAt: payment.createdAt.toISOString(),
        updatedAt: payment.updatedAt ? payment.updatedAt.toISOString() : null,
      }));
    } catch (error) {
      console.error('Error fetching payments:', error);
      throw error;
    }
  }

  // Get single payment
  async getPaymentById(paymentId, tutorId) {
    try {
      const payment = await prisma.payment.findUnique({
        where: { id: paymentId },
        include: {
          student: {
            include: {
              user: true,
            },
          },
          class: true,
        },
      });

      if (!payment || payment.tutorId !== tutorId) {
        return null;
      }

      return {
        id: payment.id,
        classId: payment.classId,
        studentId: payment.studentId,
        studentName: payment.student?.user
          ? `${payment.student.user.firstName} ${payment.student.user.lastName}`
          : 'Unknown',
        amount: payment.amount ? Number(payment.amount) : 0,
        currency: payment.currency || 'INR',
        status: payment.status,
        paymentMethod: payment.paymentMethod || 'razorpay',
        razorpayPaymentId: payment.razorpayPaymentId,
        razorpayOrderId: payment.razorpayOrderId,
        refundAmount: payment.refundAmount ? Number(payment.refundAmount) : null,
        refundReason: payment.refundReason,
        paymentNotes: payment.paymentNotes,
        createdAt: payment.createdAt.toISOString(),
        updatedAt: payment.updatedAt ? payment.updatedAt.toISOString() : null,
      };
    } catch (error) {
      console.error('Error fetching payment:', error);
      throw error;
    }
  }

  // Get earnings summary
  async getEarningsSummary(tutorId, options = {}) {
    const { startDate, endDate } = options;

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
      const totalEarnings = await prisma.payment.aggregate({
        where,
        _sum: { amount: true },
        _count: true,
      });

      const paidCount = totalEarnings._count || 0;
      const totalAmount = totalEarnings._sum?.amount || 0;

      // Get average earnings per class
      const averageEarnings = paidCount > 0 ? totalAmount / paidCount : 0;

      return {
        totalEarnings: Number(totalAmount),
        totalPayments: paidCount,
        averageEarnings: Number(averageEarnings.toFixed(2)),
      };
    } catch (error) {
      console.error('Error fetching earnings summary:', error);
      throw error;
    }
  }
}

module.exports = TutorPaymentsService;

