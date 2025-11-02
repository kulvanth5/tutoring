import 'message_model.dart';

class ConversationModel {
  final String id;
  final String tutorId;
  final String studentId;
  final String studentName;
  final MessageModel? lastMessage;
  final String? lastMessageAt;
  final int unreadCount;
  final String createdAt;
  final String updatedAt;

  ConversationModel({
    required this.id,
    required this.tutorId,
    required this.studentId,
    required this.studentName,
    this.lastMessage,
    this.lastMessageAt,
    required this.unreadCount,
    required this.createdAt,
    required this.updatedAt,
  });

  factory ConversationModel.fromJson(Map<String, dynamic> json) {
    return ConversationModel(
      id: json['id']?.toString() ?? '',
      tutorId: json['tutorId']?.toString() ?? '',
      studentId: json['studentId']?.toString() ?? '',
      studentName: json['studentName']?.toString() ?? 'Unknown Student',
      lastMessage: json['lastMessage'] != null && json['lastMessage'] is Map<String, dynamic>
          ? MessageModel.fromJson(json['lastMessage'] as Map<String, dynamic>)
          : null,
      lastMessageAt: json['lastMessageAt']?.toString(),
      unreadCount: (json['unreadCount'] is int) ? json['unreadCount'] as int : (json['unreadCount'] is num ? (json['unreadCount'] as num).toInt() : 0),
      createdAt: json['createdAt']?.toString() ?? '',
      updatedAt: json['updatedAt']?.toString() ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'tutorId': tutorId,
      'studentId': studentId,
      'studentName': studentName,
      'lastMessage': lastMessage?.toJson(),
      'lastMessageAt': lastMessageAt,
      'unreadCount': unreadCount,
      'createdAt': createdAt,
      'updatedAt': updatedAt,
    };
  }
}

