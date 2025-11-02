import '../../../../../shared/services/api_service.dart';
import '../../data/models/class_model.dart';
import '../../data/models/payment_model.dart';
import '../../data/models/analytics_model.dart';

class TutorHomeRepository {
  final ApiService _apiService = ApiService();

  // Get classes
  Future<List<ClassModel>> getClasses(String token, {String? status}) async {
    try {
      print('Fetching classes with status: $status');
      final response = await _apiService.get('/tutor/classes', queryParams: status != null ? {'status': status} : null, token: token);
      
      print('Classes API response: ${response['success']}');
      print('Classes API response keys: ${response.keys}');
      print('Classes API response data type: ${response['data']?.runtimeType}');
      
      if (response['success'] == true && response['data'] != null) {
        final data = response['data'];
        if (data is List) {
          final List<dynamic> classesData = data;
          print('Classes data count: ${classesData.length}');
          return classesData.map((json) {
            try {
              return ClassModel.fromJson(json as Map<String, dynamic>);
            } catch (e) {
              print('Error parsing class JSON: $e');
              print('Class JSON: $json');
              rethrow;
            }
          }).toList();
        } else {
          print('Classes data is not a List, it is: ${data.runtimeType}');
          return [];
        }
      }
      print('Classes API returned success: false or data is null');
      print('Response message: ${response['message']}');
      return [];
    } catch (e) {
      print('Error fetching classes: $e');
      print('Error stack: ${e.toString()}');
      return [];
    }
  }

  // Get upcoming classes
  Future<List<ClassModel>> getUpcomingClasses(String token) {
    return getClasses(token, status: 'scheduled');
  }

  // Get completed classes
  Future<List<ClassModel>> getCompletedClasses(String token) {
    return getClasses(token, status: 'completed');
  }

  // Get payments
  Future<List<PaymentModel>> getPayments(String token, {String? status}) async {
    try {
      print('Fetching payments with status: $status');
      final response = await _apiService.get('/tutor/payments', queryParams: status != null ? {'status': status} : null, token: token);
      
      print('Payments API response: ${response['success']}');
      print('Payments API response keys: ${response.keys}');
      print('Payments API response data type: ${response['data']?.runtimeType}');
      
      if (response['success'] == true && response['data'] != null) {
        final data = response['data'];
        if (data is List) {
          final List<dynamic> paymentsData = data;
          print('Payments data count: ${paymentsData.length}');
          return paymentsData.map((json) {
            try {
              return PaymentModel.fromJson(json as Map<String, dynamic>);
            } catch (e) {
              print('Error parsing payment JSON: $e');
              print('Payment JSON: $json');
              rethrow;
            }
          }).toList();
        } else {
          print('Payments data is not a List, it is: ${data.runtimeType}');
          return [];
        }
      }
      print('Payments API returned success: false or data is null');
      print('Response message: ${response['message']}');
      return [];
    } catch (e) {
      print('Error fetching payments: $e');
      print('Error stack: ${e.toString()}');
      return [];
    }
  }

  // Get completed payments
  Future<List<PaymentModel>> getCompletedPayments(String token) {
    return getPayments(token, status: 'completed');
  }

  // Get pending payments
  Future<List<PaymentModel>> getPendingPayments(String token) {
    return getPayments(token, status: 'pending');
  }

  // Get analytics
  Future<AnalyticsModel?> getAnalytics(String token) async {
    try {
      final response = await _apiService.get('/tutor/analytics/summary', token: token);
      
      if (response['success'] == true) {
        final data = response['data'] as Map<String, dynamic>;
        print('Analytics data received: $data');
        print('Total Earnings from API: ${data['totalEarnings']}');
        final analytics = AnalyticsModel.fromJson(data);
        print('Parsed Total Earnings: ${analytics.totalEarnings}');
        print('Formatted Earnings: ${analytics.formattedEarnings}');
        return analytics;
      }
      print('Analytics API returned success: false');
      return null;
    } catch (e) {
      print('Error fetching analytics: $e');
      print('Error stack: ${e.toString()}');
      return null;
    }
  }

  // Get assessment history
  Future<List<Map<String, dynamic>>> getAssessmentHistory(String token) async {
    try {
      print('Fetching assessment history');
      final response = await _apiService.get('/assessments/history', token: token);
      
      print('Assessments API response: ${response['success']}');
      print('Assessments API response keys: ${response.keys}');
      print('Assessments API response data type: ${response['data']?.runtimeType}');
      
      if (response['success'] == true && response['data'] != null) {
        final data = response['data'];
        if (data is List) {
          final List<dynamic> assessmentsData = data;
          print('Assessments data count: ${assessmentsData.length}');
          return List<Map<String, dynamic>>.from(assessmentsData);
        } else {
          print('Assessments data is not a List, it is: ${data.runtimeType}');
          return [];
        }
      }
      print('Assessments API returned success: false or data is null');
      print('Response message: ${response['message']}');
      return [];
    } catch (e) {
      print('Error fetching assessment history: $e');
      print('Error stack: ${e.toString()}');
      return [];
    }
  }

  // Reschedule class
  Future<bool> rescheduleClass(String token, String classId, DateTime newDateTime) async {
    try {
      final response = await _apiService.put(
        '/tutor/classes/$classId/reschedule',
        body: {
          'scheduledAt': newDateTime.toIso8601String(),
        },
        token: token,
      );

      return response['success'] == true;
    } catch (e) {
      print('Error rescheduling class: $e');
      return false;
    }
  }
}

