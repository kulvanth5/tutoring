class ClassModel {
  final String id;
  final String studentId;
  final String studentName;
  final String subject;
  final DateTime scheduledAt;
  final int durationMinutes;
  final String status;
  final String? meetingLink;
  final String? classNotes;
  final double? rating;
  final String? feedback;
  final DateTime createdAt;
  final DateTime? updatedAt;

  ClassModel({
    required this.id,
    required this.studentId,
    required this.studentName,
    required this.subject,
    required this.scheduledAt,
    required this.durationMinutes,
    required this.status,
    this.meetingLink,
    this.classNotes,
    this.rating,
    this.feedback,
    required this.createdAt,
    this.updatedAt,
  });

  factory ClassModel.fromJson(Map<String, dynamic> json) {
    return ClassModel(
      id: json['id'] as String,
      studentId: json['studentId'] as String,
      studentName: json['studentName'] as String? ?? 'Unknown',
      subject: json['subject'] as String,
      scheduledAt: DateTime.parse(json['scheduledAt'] as String),
      durationMinutes: json['durationMinutes'] as int,
      status: json['status'] as String,
      meetingLink: json['meetingLink'] as String?,
      classNotes: json['classNotes'] as String?,
      rating: json['rating'] != null ? (json['rating'] as num).toDouble() : null,
      feedback: json['feedback'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: json['updatedAt'] != null ? DateTime.parse(json['updatedAt'] as String) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'studentId': studentId,
      'studentName': studentName,
      'subject': subject,
      'scheduledAt': scheduledAt.toIso8601String(),
      'durationMinutes': durationMinutes,
      'status': status,
      'meetingLink': meetingLink,
      'classNotes': classNotes,
      'rating': rating,
      'feedback': feedback,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt?.toIso8601String(),
    };
  }

  bool get isUpcoming => status.toLowerCase() == 'scheduled';
  bool get isCompleted => status.toLowerCase() == 'completed';
  bool get isCancelled => status.toLowerCase() == 'cancelled';
  bool get isOngoing => status.toLowerCase() == 'ongoing';

  DateTime get endTime => scheduledAt.add(Duration(minutes: durationMinutes));
  
  String get durationString {
    if (durationMinutes >= 60) {
      final hours = durationMinutes ~/ 60;
      final minutes = durationMinutes % 60;
      return minutes > 0 ? '$hours h $minutes min' : '$hours h';
    }
    return '$durationMinutes min';
  }
}

