class ConnectedTutor {
  final String id;
  final String name;
  final String subject;
  final String? profileImage;
  final String status; // 'online', 'offline', 'busy'
  final double rating;
  final int reviewCount;

  ConnectedTutor({
    required this.id,
    required this.name,
    required this.subject,
    this.profileImage,
    required this.status,
    required this.rating,
    required this.reviewCount,
  });

  static List<ConnectedTutor> sampleData = [
    ConnectedTutor(
      id: '1',
      name: 'Dr. Sarah Johnson',
      subject: 'Mathematics',
      status: 'online',
      rating: 4.8,
      reviewCount: 124,
    ),
    ConnectedTutor(
      id: '2',
      name: 'Prof. Michael Chen',
      subject: 'Physics',
      status: 'offline',
      rating: 4.9,
      reviewCount: 89,
    ),
  ];
}

class Assignment {
  final String id;
  final String title;
  final String subject;
  final DateTime dueDate;
  final String status; // 'pending', 'submitted', 'graded'
  final int progress;

  Assignment({
    required this.id,
    required this.title,
    required this.subject,
    required this.dueDate,
    required this.status,
    required this.progress,
  });

  static List<Assignment> sampleData = [
    Assignment(
      id: '1',
      title: 'Algebra Practice Problems',
      subject: 'Mathematics',
      dueDate: DateTime.now().add(const Duration(days: 3)),
      status: 'pending',
      progress: 0,
    ),
    Assignment(
      id: '2',
      title: 'Science Project: Solar System',
      subject: 'Physics',
      dueDate: DateTime.now().add(const Duration(days: 7)),
      status: 'pending',
      progress: 30,
    ),
    Assignment(
      id: '3',
      title: 'Essay on World History',
      subject: 'History',
      dueDate: DateTime.now().subtract(const Duration(days: 2)),
      status: 'submitted',
      progress: 100,
    ),
  ];
}

class AssessmentResult {
  final String id;
  final String testName;
  final String subject;
  final DateTime date;
  final int score;
  final int totalQuestions;
  final String grade;

  AssessmentResult({
    required this.id,
    required this.testName,
    required this.subject,
    required this.date,
    required this.score,
    required this.totalQuestions,
    required this.grade,
  });

  double get percentage => (score / totalQuestions) * 100;

  static List<AssessmentResult> sampleData = [
    AssessmentResult(
      id: '1',
      testName: 'Math Quiz - Algebra',
      subject: 'Mathematics',
      date: DateTime.now().subtract(const Duration(days: 2)),
      score: 18,
      totalQuestions: 20,
      grade: 'A',
    ),
    AssessmentResult(
      id: '2',
      testName: 'Physics Midterm',
      subject: 'Physics',
      date: DateTime.now().subtract(const Duration(days: 5)),
      score: 75,
      totalQuestions: 100,
      grade: 'B',
    ),
  ];
}

class UpcomingClass {
  final String id;
  final String tutorName;
  final String subject;
  final DateTime startTime;
  final DateTime endTime;
  final String type; // 'live', 'recorded'
  final String? zoomLink;

  UpcomingClass({
    required this.id,
    required this.tutorName,
    required this.subject,
    required this.startTime,
    required this.endTime,
    required this.type,
    this.zoomLink,
  });

  static List<UpcomingClass> sampleData = [
    UpcomingClass(
      id: '1',
      tutorName: 'Dr. Sarah Johnson',
      subject: 'Mathematics - Algebra',
      startTime: DateTime.now().add(const Duration(hours: 2)),
      endTime: DateTime.now().add(const Duration(hours: 3)),
      type: 'live',
      zoomLink: 'https://zoom.us/j/123456',
    ),
    UpcomingClass(
      id: '2',
      tutorName: 'Prof. Michael Chen',
      subject: 'Physics - Mechanics',
      startTime: DateTime.now().add(const Duration(days: 1, hours: 14)),
      endTime: DateTime.now().add(const Duration(days: 1, hours: 15)),
      type: 'live',
    ),
  ];
}

