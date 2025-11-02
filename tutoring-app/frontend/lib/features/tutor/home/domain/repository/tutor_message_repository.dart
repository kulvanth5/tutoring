import '../../../../../shared/services/api_service.dart';
import '../../data/models/conversation_model.dart';
import '../../data/models/message_model.dart';

class TutorMessageRepository {
  final ApiService _apiService = ApiService();

  // Get all conversations for tutor
  Future<List<ConversationModel>> getConversations(String token, {int limit = 50, int offset = 0}) async {
    try {
      print('Fetching conversations');
      final response = await _apiService.get(
        '/tutor/messages/conversations',
        queryParams: {
          'limit': limit.toString(),
          'offset': offset.toString(),
        },
        token: token,
      );

      print('Conversations API response: ${response['success']}');
      print('Conversations API response keys: ${response.keys}');
      print('Conversations API response data type: ${response['data']?.runtimeType}');

      if (response['success'] == true && response['data'] != null) {
        final data = response['data'];
        if (data is List) {
          final List<dynamic> conversationsData = data;
          print('Conversations data count: ${conversationsData.length}');
          final List<ConversationModel> conversations = [];
          for (var json in conversationsData) {
            try {
              if (json is Map<String, dynamic>) {
                conversations.add(ConversationModel.fromJson(json));
              } else {
                print('Warning: Conversation item is not a Map: ${json.runtimeType}');
              }
            } catch (e) {
              print('Error parsing conversation JSON: $e');
              print('Conversation JSON: $json');
              // Continue with next conversation instead of failing completely
            }
          }
          return conversations;
        } else {
          print('Conversations data is not a List, it is: ${data.runtimeType}');
          return [];
        }
      }
      print('Conversations API returned success: false or data is null');
      print('Response message: ${response['message']}');
      return [];
    } catch (e) {
      print('Error fetching conversations: $e');
      print('Error stack: ${e.toString()}');
      return [];
    }
  }

  // Get or create conversation with a student
  Future<ConversationModel?> getOrCreateConversation(String token, String studentId) async {
    try {
      print('Getting or creating conversation with student: $studentId');
      // We'll use the generic POST method - need to add it to ApiService
      final response = await _apiService.post(
        '/tutor/messages/conversations',
        body: {'studentId': studentId},
        token: token,
      );

      if (response['success'] == true && response['data'] != null) {
        return ConversationModel.fromJson(response['data'] as Map<String, dynamic>);
      }
      return null;
    } catch (e) {
      print('Error getting/creating conversation: $e');
      return null;
    }
  }

  // Get messages for a conversation
  Future<List<MessageModel>> getMessages(String token, String conversationId, {int limit = 100, int offset = 0}) async {
    try {
      print('Fetching messages for conversation: $conversationId');
      final response = await _apiService.get(
        '/tutor/messages/conversations/$conversationId',
        queryParams: {
          'limit': limit.toString(),
          'offset': offset.toString(),
        },
        token: token,
      );

      print('Messages API response: ${response['success']}');
      if (response['success'] == true && response['data'] != null) {
        final data = response['data'];
        if (data is List) {
          final List<dynamic> messagesData = data;
          print('Messages data count: ${messagesData.length}');
          final List<MessageModel> messages = [];
          for (var json in messagesData) {
            try {
              if (json is Map<String, dynamic>) {
                messages.add(MessageModel.fromJson(json));
              } else {
                print('Warning: Message item is not a Map: ${json.runtimeType}');
              }
            } catch (e) {
              print('Error parsing message JSON: $e');
              print('Message JSON: $json');
              // Continue with next message instead of failing completely
            }
          }
          return messages;
        } else {
          print('Messages data is not a List, it is: ${data.runtimeType}');
          return [];
        }
      }
      return [];
    } catch (e) {
      print('Error fetching messages: $e');
      return [];
    }
  }

  // Send a message
  Future<MessageModel?> sendMessage(
    String token,
    String studentId,
    String content, {
    String messageType = 'TEXT',
  }) async {
    try {
      print('Sending message to student: $studentId');
      final response = await _apiService.post(
        '/tutor/messages/send',
        body: {
          'studentId': studentId,
          'content': content,
          'messageType': messageType,
        },
        token: token,
      );

      if (response['success'] == true && response['data'] != null) {
        return MessageModel.fromJson(response['data'] as Map<String, dynamic>);
      }
      return null;
    } catch (e) {
      print('Error sending message: $e');
      return null;
    }
  }

  // Mark messages as read
  Future<bool> markAsRead(String token, String conversationId) async {
    try {
      final response = await _apiService.put(
        '/tutor/messages/conversations/$conversationId/read',
        body: {},
        token: token,
      );
      return response['success'] == true;
    } catch (e) {
      print('Error marking messages as read: $e');
      return false;
    }
  }

  // Clear all messages in a conversation
  Future<bool> clearMessages(String token, String conversationId) async {
    try {
      final response = await _apiService.delete(
        '/tutor/messages/conversations/$conversationId',
        token: token,
      );
      return response['success'] == true;
    } catch (e) {
      print('Error clearing messages: $e');
      return false;
    }
  }
}

