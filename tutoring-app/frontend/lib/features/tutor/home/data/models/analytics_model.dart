class AnalyticsModel {
  final int totalClasses;
  final int completedClasses;
  final int upcomingClasses;
  final int cancelledClasses;
  final double totalEarnings;
  final double averageRating;
  final int totalFeedbacks;
  final double completionRate;
  final List<SubjectAnalytics> subjectBreakdown;

  AnalyticsModel({
    required this.totalClasses,
    required this.completedClasses,
    required this.upcomingClasses,
    required this.cancelledClasses,
    required this.totalEarnings,
    required this.averageRating,
    required this.totalFeedbacks,
    required this.completionRate,
    required this.subjectBreakdown,
  });

  factory AnalyticsModel.fromJson(Map<String, dynamic> json) {
    return AnalyticsModel(
      totalClasses: json['totalClasses'] as int,
      completedClasses: json['completedClasses'] as int,
      upcomingClasses: json['upcomingClasses'] as int,
      cancelledClasses: json['cancelledClasses'] as int,
      totalEarnings: (json['totalEarnings'] as num).toDouble(),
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
      'totalEarnings': totalEarnings,
      'averageRating': averageRating,
      'totalFeedbacks': totalFeedbacks,
      'completionRate': completionRate,
      'subjectBreakdown': subjectBreakdown.map((s) => s.toJson()).toList(),
    };
  }

  String get formattedEarnings {
    if (totalEarnings >= 100000) {
      return '₹${(totalEarnings / 100000).toStringAsFixed(1)}L';
    } else if (totalEarnings >= 1000) {
      return '₹${(totalEarnings / 1000).toStringAsFixed(1)}K';
    }
    return '₹${totalEarnings.toStringAsFixed(0)}';
  }
}

class SubjectAnalytics {
  final String subject;
  final int classCount;
  final int studentCount;
  final double earnings;
  final double averageRating;
  final int feedbackCount;

  SubjectAnalytics({
    required this.subject,
    required this.classCount,
    required this.studentCount,
    required this.earnings,
    required this.averageRating,
    required this.feedbackCount,
  });

  factory SubjectAnalytics.fromJson(Map<String, dynamic> json) {
    return SubjectAnalytics(
      subject: json['subject'] as String,
      classCount: json['classCount'] as int,
      studentCount: json['studentCount'] as int,
      earnings: (json['earnings'] as num).toDouble(),
      averageRating: (json['averageRating'] as num).toDouble(),
      feedbackCount: json['feedbackCount'] as int,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'subject': subject,
      'classCount': classCount,
      'studentCount': studentCount,
      'earnings': earnings,
      'averageRating': averageRating,
      'feedbackCount': feedbackCount,
    };
  }

  String get formattedEarnings {
    if (earnings >= 100000) {
      return '₹${(earnings / 100000).toStringAsFixed(1)}L';
    } else if (earnings >= 1000) {
      return '₹${(earnings / 1000).toStringAsFixed(1)}K';
    }
    return '₹${earnings.toStringAsFixed(0)}';
  }
}

