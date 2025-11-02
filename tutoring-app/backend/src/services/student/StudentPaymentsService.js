const { prisma } = require('../../config/prisma');

class StudentPaymentsService {
  // Get payments for student
  async getPayments(studentId, options = {}) {
    const { status, limit = 50, offset = 0 } = options;

    const where = { studentId };

    if (status) {
      const normalized = String(status).toLowerCase();
      // Accept both lowercase and uppercase variants
      where.status = { in: [normalized, normalized.toUpperCase()] };
    }

    try {
      console.log('StudentPaymentsService - Fetching payments:', { studentId, status, limit, offset });
      const payments = await prisma.payment.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { createdAt: 'desc' },
        include: {
          tutor: { include: { user: true } },
          class: true,
        },
      });
      console.log(`StudentPaymentsService - Found ${payments.length} payments`);

      return payments.map(payment => ({
        id: payment.id,
        classId: payment.classId,
        tutorId: payment.tutorId,
        tutorName: payment.tutor?.user
          ? `${payment.tutor.user.firstName} ${payment.tutor.user.lastName}`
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
  async getPaymentById(paymentId, studentId) {
    try {
      const payment = await prisma.payment.findUnique({
        where: { id: paymentId },
        include: {
          tutor: {
            include: {
              user: true,
            },
          },
          class: true,
        },
      });

      if (!payment || payment.studentId !== studentId) {
        return null;
      }

      return {
        id: payment.id,
        classId: payment.classId,
        tutorId: payment.tutorId,
        tutorName: payment.tutor?.user
          ? `${payment.tutor.user.firstName} ${payment.tutor.user.lastName}`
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

  // Get spending summary
  async getSpendingSummary(studentId, options = {}) {
    const { startDate, endDate } = options;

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
      const spendingAggregate = await prisma.payment.aggregate({
        where,
        _sum: { amount: true },
        _count: true,
      });

      const paidCount = spendingAggregate._count || 0;
      const totalAmount = spendingAggregate._sum?.amount || 0;

      // Get average spending per class
      const averageSpending = paidCount > 0 ? totalAmount / paidCount : 0;

      return {
        totalSpending: Number(totalAmount),
        totalPayments: paidCount,
        averageSpending: Number(averageSpending.toFixed(2)),
      };
    } catch (error) {
      console.error('Error fetching spending summary:', error);
      throw error;
    }
  }
}

module.exports = StudentPaymentsService;

