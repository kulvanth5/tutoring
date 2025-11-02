class PaymentModel {
  final String id;
  final String? classId;
  final String studentId;
  final String studentName;
  final double amount;
  final String currency;
  final String status;
  final String paymentMethod;
  final String? razorpayPaymentId;
  final String? razorpayOrderId;
  final double? refundAmount;
  final String? refundReason;
  final String? paymentNotes;
  final DateTime createdAt;
  final DateTime? updatedAt;

  PaymentModel({
    required this.id,
    this.classId,
    required this.studentId,
    required this.studentName,
    required this.amount,
    required this.currency,
    required this.status,
    required this.paymentMethod,
    this.razorpayPaymentId,
    this.razorpayOrderId,
    this.refundAmount,
    this.refundReason,
    this.paymentNotes,
    required this.createdAt,
    this.updatedAt,
  });

  factory PaymentModel.fromJson(Map<String, dynamic> json) {
    return PaymentModel(
      id: json['id'] as String,
      classId: json['classId'] as String?,
      studentId: json['studentId'] as String,
      studentName: json['studentName'] as String? ?? 'Unknown',
      amount: (json['amount'] as num).toDouble(),
      currency: json['currency'] as String? ?? 'INR',
      status: json['status'] as String,
      paymentMethod: json['paymentMethod'] as String? ?? 'razorpay',
      razorpayPaymentId: json['razorpayPaymentId'] as String?,
      razorpayOrderId: json['razorpayOrderId'] as String?,
      refundAmount: json['refundAmount'] != null ? (json['refundAmount'] as num).toDouble() : null,
      refundReason: json['refundReason'] as String?,
      paymentNotes: json['paymentNotes'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: json['updatedAt'] != null ? DateTime.parse(json['updatedAt'] as String) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'classId': classId,
      'studentId': studentId,
      'studentName': studentName,
      'amount': amount,
      'currency': currency,
      'status': status,
      'paymentMethod': paymentMethod,
      'razorpayPaymentId': razorpayPaymentId,
      'razorpayOrderId': razorpayOrderId,
      'refundAmount': refundAmount,
      'refundReason': refundReason,
      'paymentNotes': paymentNotes,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt?.toIso8601String(),
    };
  }

  bool get isCompleted => status.toLowerCase() == 'completed';
  bool get isPending => status.toLowerCase() == 'pending';
  bool get isFailed => status.toLowerCase() == 'failed';
  bool get isRefunded => status.toLowerCase() == 'refunded';

  String get formattedAmount {
    return '₹${amount.toStringAsFixed(2)}';
  }
}

