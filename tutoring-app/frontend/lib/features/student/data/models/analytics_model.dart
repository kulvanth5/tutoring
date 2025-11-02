class StudentAnalyticsModel {
  final int totalClasses;
  final int completedClasses;
  final int upcomingClasses;
  final int cancelledClasses;
  final double totalSpending;
  final double averageRating;
  final int totalFeedbacks;
  final double completionRate;
  final List<SubjectAnalytics> subjectBreakdown;

  StudentAnalyticsModel({
    required this.totalClasses,
    required this.completedClasses,
    required this.upcomingClasses,
    required this.cancelledClasses,
    required this.totalSpending,
    required this.averageRating,
    required this.totalFeedbacks,
    required this.completionRate,
    required this.subjectBreakdown,
  });

  factory StudentAnalyticsModel.fromJson(Map<String, dynamic> json) {
    return StudentAnalyticsModel(
      totalClasses: json['totalClasses'] as int,
      completedClasses: json['completedClasses'] as int,
      upcomingClasses: json['upcomingClasses'] as int,
      cancelledClasses: json['cancelledClasses'] as int,
      totalSpending: (json['totalSpending'] as num).toDouble(),
      averageRating: (json['averageRating'] as num).toDouble(),
      totalFeedbacks: json['totalFeedbacks'] as int,
      completionRate: (json['completionRate'] as num).toDouble(),
      subjectBreakdown: (json['subjectBreakdown'] as List<dynamic>?)
          ?.map((item) => SubjectAnalytics.fromJson(item as Map<String, dynamic>))
          .toList() ?? [],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'totalClasses': totalClasses,
      'completedClasses': completedClasses,
      'upcomingClasses': upcomingClasses,
      'cancelledClasses': cancelledClasses,
      'totalSpending': totalSpending,
      'averageRating': averageRating,
      'totalFeedbacks': totalFeedbacks,
      'completionRate': completionRate,
      'subjectBreakdown': subjectBreakdown.map((s) => s.toJson()).toList(),
    };
  }

  String get formattedSpending {
    if (totalSpending >= 100000) {
      return '₹${(totalSpending / 100000).toStringAsFixed(1)}L';
    } else if (totalSpending >= 1000) {
      return '₹${(totalSpending / 1000).toStringAsFixed(1)}K';
    }
    return '₹${totalSpending.toStringAsFixed(0)}';
  }
}

class SubjectAnalytics {
  final String subject;
  final int classCount;
  final int tutorCount;
  final double spending;
  final double averageRating;
  final int feedbackCount;

  SubjectAnalytics({
    required this.subject,
    required this.classCount,
    required this.tutorCount,
    required this.spending,
    required this.averageRating,
    required this.feedbackCount,
  });

  factory SubjectAnalytics.fromJson(Map<String, dynamic> json) {
    return SubjectAnalytics(
      subject: json['subject'] as String,
      classCount: json['classCount'] as int,
      tutorCount: json['tutorCount'] as int,
      spending: (json['spending'] as num).toDouble(),
      averageRating: (json['averageRating'] as num).toDouble(),
      feedbackCount: json['feedbackCount'] as int,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'subject': subject,
      'classCount': classCount,
      'tutorCount': tutorCount,
      'spending': spending,
      'averageRating': averageRating,
      'feedbackCount': feedbackCount,
    };
  }

  String get formattedSpending {
    if (spending >= 100000) {
      return '₹${(spending / 100000).toStringAsFixed(1)}L';
    } else if (spending >= 1000) {
      return '₹${(spending / 1000).toStringAsFixed(1)}K';
    }
    return '₹${spending.toStringAsFixed(0)}';
  }
}

