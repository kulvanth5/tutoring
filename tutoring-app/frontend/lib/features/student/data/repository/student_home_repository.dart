import '../../../../../shared/services/api_service.dart';
import '../models/class_model.dart';
import '../models/payment_model.dart';
import '../models/analytics_model.dart';

class StudentHomeRepository {
  final ApiService _apiService = ApiService();

  // Get classes
  Future<List<StudentClassModel>> getClasses(String token, {String? status}) async {
    try {
      print('Fetching student classes with status: $status');
      final response = await _apiService.get('/students/classes', queryParams: status != null ? {'status': status} : null, token: token);
      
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
              return StudentClassModel.fromJson(json as Map<String, dynamic>);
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
  Future<List<StudentClassModel>> getUpcomingClasses(String token) {
    return getClasses(token, status: 'scheduled');
  }

  // Get completed classes
  Future<List<StudentClassModel>> getCompletedClasses(String token) {
    return getClasses(token, status: 'completed');
  }

  // Get payments
  Future<List<StudentPaymentModel>> getPayments(String token, {String? status}) async {
    try {
      print('Fetching student payments with status: $status');
      final response = await _apiService.get('/students/payments', queryParams: status != null ? {'status': status} : null, token: token);
      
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
              return StudentPaymentModel.fromJson(json as Map<String, dynamic>);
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
  Future<List<StudentPaymentModel>> getCompletedPayments(String token) {
    return getPayments(token, status: 'completed');
  }

  // Get pending payments
  Future<List<StudentPaymentModel>> getPendingPayments(String token) {
    return getPayments(token, status: 'pending');
  }

  // Get analytics
  Future<StudentAnalyticsModel?> getAnalytics(String token) async {
    try {
      final response = await _apiService.get('/students/analytics/summary', token: token);
      
      if (response['success'] == true) {
        final data = response['data'] as Map<String, dynamic>;
        print('Analytics data received: $data');
        print('Total Spending from API: ${data['totalSpending']}');
        final analytics = StudentAnalyticsModel.fromJson(data);
        print('Parsed Total Spending: ${analytics.totalSpending}');
        print('Formatted Spending: ${analytics.formattedSpending}');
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

  // Get assessment history (reuse from tutor, but for student perspective if needed)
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

  // Cancel class
  Future<bool> cancelClass(String token, String classId) async {
    try {
      final response = await _apiService.put(
        '/students/classes/$classId/cancel',
        body: {},
        token: token,
      );

      return response['success'] == true;
    } catch (e) {
      print('Error cancelling class: $e');
      return false;
    }
  }
}

