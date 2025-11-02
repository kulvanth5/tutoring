import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:flutter/material.dart';
import 'package:fluttertoast/fluttertoast.dart';
import 'package:flutter/foundation.dart' show kIsWeb;
import 'dart:io' show Platform;

class ApiService {
  // Use 10.0.2.2 for Android emulator, localhost for web/desktop
  String get baseUrl {
    if (kIsWeb) {
      // Running on web browser
      return 'http://localhost:3000/api';
    } else if (Platform.isAndroid) {
      // Running on Android (emulator or device)
      return 'http://10.0.2.2:3000/api';
    } else if (Platform.isIOS) {
      // Running on iOS simulator
      return 'http://localhost:3000/api';
    } else {
      // Running on desktop (Windows, macOS, Linux)
      return 'http://localhost:3000/api';
    }
  }
  
  // Headers
  Map<String, String> get _headers => {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    
  Map<String, String> _getAuthHeaders(String token) => {
    ..._headers,
    if (token.isNotEmpty) 'Authorization': 'Bearer $token',
  };
  
  // Tutor Registration
  Future<Map<String, dynamic>> registerTutor(Map<String, dynamic> data) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/tutor/register'),
        headers: _headers,
        body: jsonEncode(data),
      );
      
      final responseData = jsonDecode(response.body);
      
      if (response.statusCode == 201) {
        return {
          'success': true,
          'data': responseData['data'],
          'message': responseData['message'],
        };
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Registration failed',
          'errors': responseData['errors'],
        };
      }
    } catch (e) {
      return {
        'success': false,
        'message': 'Network error. Please try again.',
        'error': e.toString(),
      };
    }
  }
  
  // Student Registration
  Future<Map<String, dynamic>> registerStudent(Map<String, dynamic> data) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/register'),
        headers: _headers,
        body: jsonEncode(data),
      );
      
      final responseData = jsonDecode(response.body);
      
      if (response.statusCode == 201) {
        return {
          'success': true,
          'data': responseData['data'],
          'message': responseData['message'],
        };
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Registration failed',
          'errors': responseData['errors'],
        };
      }
    } catch (e) {
      return {
        'success': false,
        'message': 'Network error. Please try again.',
        'error': e.toString(),
      };
    }
  }
  
  // Login
  Future<Map<String, dynamic>> login(String phoneNumber, String password) async {
    try {
      final url = '$baseUrl/auth/login';
      print('🚀 LOGIN API Call');
      print('📋 URL: $url');
      print('📋 Base URL: $baseUrl');
      
      final response = await http.post(
        Uri.parse(url),
        headers: _headers,
        body: jsonEncode({
          'phoneNumber': phoneNumber,
          'password': password,
        }),
      );
      
      print('✅ Login Response Status: ${response.statusCode}');
      print('📥 Response: ${response.body}');
      
      final responseData = jsonDecode(response.body);
      
      if (response.statusCode == 200) {
        // Store token if provided
        if (responseData['data']['token'] != null) {
          // You can store this in shared preferences or secure storage
          print('Login successful, token received');
        }
        
        return {
          'success': true,
          'data': responseData['data'],
          'message': responseData['message'],
        };
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Login failed',
          'errors': responseData['errors'],
        };
      }
    } catch (e) {
      return {
        'success': false,
        'message': 'Network error. Please try again.',
        'error': e.toString(),
      };
    }
  }
  
  // Resend OTP
  Future<Map<String, dynamic>> resendOtp(String phoneNumber) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/tutor/resend-otp'),
        headers: _headers,
        body: jsonEncode({'phoneNumber': phoneNumber}),
      );
      
      final responseData = jsonDecode(response.body);
      
      if (response.statusCode == 200) {
        return {
          'success': true,
          'data': responseData['data'],
          'message': responseData['message'],
        };
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Failed to resend OTP',
        };
      }
    } catch (e) {
      return {
        'success': false,
        'message': 'Network error. Please try again.',
        'error': e.toString(),
      };
    }
  }
  
  // Tutor Profile
  Future<Map<String, dynamic>> getTutorProfile(String token) async {
    return await get('/tutor/profile', token: token);
  }

  Future<Map<String, dynamic>> updateTutorProfile(String token, Map<String, dynamic> body) async {
    return await put('/tutor/profile', body: body, token: token);
  }

  Future<Map<String, dynamic>> updateTutorPassword(String token, String newPasswordHash) async {
    return await put('/tutor/profile/password', body: { 'newPasswordHash': newPasswordHash }, token: token);
  }

  Future<Map<String, dynamic>> updatePayoutPreference(String token, String payoutPreference) async {
    return await put('/tutor/profile/payout', body: { 'payoutPreference': payoutPreference }, token: token);
  }
  
  // Get Tutor Status
  Future<Map<String, dynamic>> getTutorStatus(String token) async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/tutor/status'),
        headers: _getAuthHeaders(token),
      );
      
      final responseData = jsonDecode(response.body);
      
      if (response.statusCode == 200) {
        return {
          'success': true,
          'data': responseData['data'],
        };
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Failed to get status',
        };
      }
    } catch (e) {
      return {
        'success': false,
        'message': 'Network error. Please try again.',
        'error': e.toString(),
      };
    }
  }
  
  // Generic GET request with optional token
  Future<Map<String, dynamic>> get(String endpoint, {Map<String, String>? queryParams, String? token}) async {
    try {
      String url = '$baseUrl$endpoint';
      
      if (queryParams != null && queryParams.isNotEmpty) {
        final uri = Uri.parse(url);
        url = uri.replace(queryParameters: queryParams).toString();
      }
      
      print('🚀 API GET Request: $url');
      print('📋 Base URL: $baseUrl');
      print('📝 Endpoint: $endpoint');
    
    Map<String, String> headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    
    if (token != null && token.isNotEmpty) {
      headers['Authorization'] = 'Bearer $token';
    }
    
      print('📤 Sending GET request with headers: $headers');
      
      final response = await http.get(
        Uri.parse(url),
        headers: headers,
      ).timeout(const Duration(seconds: 30));
      
      print('✅ API GET Response status: ${response.statusCode}');
      print('📥 Response body: ${response.body}');
      
      Map<String, dynamic> responseData;
      try {
        responseData = jsonDecode(response.body) as Map<String, dynamic>;
      } catch (e) {
        print('❌ Failed to parse response body: ${response.body}');
        return {
          'success': false,
          'message': 'Invalid response from server',
          'error': 'Failed to parse JSON: $e',
        };
      }
      
      print('📋 Parsed response data keys: ${responseData.keys}');
      print('📋 Response data type: ${responseData.runtimeType}');
      
      if (response.statusCode == 200) {
        final result = {
          'success': true,
          'data': responseData['data'] ?? responseData,
          'message': responseData['message'],
        };
        print('✅ Returning success response');
        print('📊 Data type in result: ${result['data']?.runtimeType}');
        print('📊 Data is List: ${result['data'] is List}');
        if (result['data'] is List) {
          print('📊 List length: ${(result['data'] as List).length}');
        }
        return result;
      } else {
        print('❌ Non-200 status code: ${response.statusCode}');
        print('❌ Error message: ${responseData['message']}');
        return {
          'success': false,
          'message': responseData['message'] ?? 'Request failed',
          'errors': responseData['errors'],
          'statusCode': response.statusCode,
        };
      }
    } catch (e, stackTrace) {
      print('❌ Exception in API GET request: $e');
      print('❌ Stack trace: $stackTrace');
      return {
        'success': false,
        'message': 'Network error. Please check your connection and try again.',
        'error': e.toString(),
      };
    }
  }

  // Token-based POST request
  Future<Map<String, dynamic>> post(String endpoint, {Map<String, dynamic>? body, String? token}) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl$endpoint'),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          if (token != null && token.isNotEmpty) 'Authorization': 'Bearer $token',
        },
        body: body != null ? jsonEncode(body) : null,
      );
      
      Map<String, dynamic> responseData;
      try {
        responseData = jsonDecode(response.body) as Map<String, dynamic>;
      } catch (e) {
        return {
          'success': false,
          'message': 'Invalid response from server',
          'error': 'Failed to parse JSON: $e',
        };
      }
      
      if (response.statusCode == 200 || response.statusCode == 201) {
        return {
          'success': true,
          'data': responseData['data'] ?? responseData,
          'message': responseData['message'],
        };
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Request failed',
          'errors': responseData['errors'],
          'statusCode': response.statusCode,
        };
      }
    } catch (e, stackTrace) {
      print('❌ Exception in API POST request: $e');
      print('❌ Stack trace: $stackTrace');
      return {
        'success': false,
        'message': 'Network error. Please check your connection and try again.',
        'error': e.toString(),
      };
    }
  }

  // Token-based PUT request
  Future<Map<String, dynamic>> put(String endpoint, {Map<String, dynamic>? body, String? token}) async {
    try {
      final response = await http.put(
        Uri.parse('$baseUrl$endpoint'),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          if (token != null && token.isNotEmpty) 'Authorization': 'Bearer $token',
        },
        body: body != null ? jsonEncode(body) : null,
      );
      
      Map<String, dynamic> responseData;
      try {
        responseData = jsonDecode(response.body) as Map<String, dynamic>;
      } catch (e) {
        return {
          'success': false,
          'message': 'Invalid response from server',
          'error': 'Failed to parse JSON: $e',
        };
      }
      
      if (response.statusCode == 200 || response.statusCode == 201) {
        return {
          'success': true,
          'data': responseData['data'] ?? responseData,
          'message': responseData['message'],
        };
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Request failed',
          'errors': responseData['errors'],
          'statusCode': response.statusCode,
        };
      }
    } catch (e, stackTrace) {
      print('❌ Exception in API PUT request: $e');
      print('❌ Stack trace: $stackTrace');
      return {
        'success': false,
        'message': 'Network error. Please check your connection and try again.',
        'error': e.toString(),
      };
    }
  }

  // Token-based DELETE request
  Future<Map<String, dynamic>> delete(String endpoint, {String? token}) async {
    try {
      final response = await http.delete(
        Uri.parse('$baseUrl$endpoint'),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          if (token != null && token.isNotEmpty) 'Authorization': 'Bearer $token',
        },
      );
      
      Map<String, dynamic> responseData;
      try {
        responseData = jsonDecode(response.body) as Map<String, dynamic>;
      } catch (e) {
        return {
          'success': false,
          'message': 'Invalid response from server',
          'error': 'Failed to parse JSON: $e',
        };
      }
      
      if (response.statusCode == 200 || response.statusCode == 204) {
        return {
          'success': true,
          'data': responseData['data'] ?? responseData,
          'message': responseData['message'],
        };
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Request failed',
          'errors': responseData['errors'],
          'statusCode': response.statusCode,
        };
      }
    } catch (e, stackTrace) {
      print('❌ Exception in API DELETE request: $e');
      print('❌ Stack trace: $stackTrace');
      return {
        'success': false,
        'message': 'Network error. Please check your connection and try again.',
        'error': e.toString(),
      };
    }
  }

  // Assessment Methods
  Future<Map<String, dynamic>> startAssessment(
    String token,
    List<int> classNumbers,
    List<String> subjects,
    {int totalQuestions = 15}
  ) async {
    try {
      print('Starting assessment with token: ${token.substring(0, 20)}...');
      print('Class numbers: $classNumbers');
      print('Subjects: $subjects');
      
      final response = await http.post(
        Uri.parse('$baseUrl/assessments/start'),
        headers: _getAuthHeaders(token),
        body: jsonEncode({
          'classNumbers': classNumbers,
          'subjects': subjects,
          'totalQuestions': totalQuestions,
        }),
      );
      
      print('Assessment response status: ${response.statusCode}');
      print('Assessment response body: ${response.body}');
      
      final responseData = jsonDecode(response.body);
      
      if (response.statusCode == 200) {
        return {
          'success': true,
          'data': responseData['data'],
        };
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Failed to start assessment',
        };
      }
    } catch (e) {
      print('Assessment error: $e');
      return {
        'success': false,
        'message': 'Network error. Please try again.',
        'error': e.toString(),
      };
    }
  }

  Future<Map<String, dynamic>> submitAnswer(
    String token,
    String questionId,
    String selectedAnswer,
    int timeSpent,
    {String assessmentType = 'ONBOARDING'}
  ) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/assessments/submit-answer'),
        headers: _getAuthHeaders(token),
        body: jsonEncode({
          'questionId': questionId,
          'selectedAnswer': selectedAnswer,
          'timeSpent': timeSpent,
          'assessmentType': assessmentType,
        }),
      );
      
      final responseData = jsonDecode(response.body);
      
      if (response.statusCode == 200) {
        return {
          'success': true,
          'data': responseData['data'],
        };
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Failed to submit answer',
        };
      }
    } catch (e) {
      return {
        'success': false,
        'message': 'Network error. Please try again.',
        'error': e.toString(),
      };
    }
  }

  Future<Map<String, dynamic>> completeAssessment(
    String token,
    String sessionId,
  ) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/assessments/complete/$sessionId'),
        headers: _getAuthHeaders(token),
        body: jsonEncode({}), // Send empty JSON object
      );
      
      final responseData = jsonDecode(response.body);
      
      if (response.statusCode == 200) {
        return {
          'success': true,
          'data': responseData['data'],
        };
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Failed to complete assessment',
        };
      }
    } catch (e) {
      return {
        'success': false,
        'message': 'Network error. Please try again.',
        'error': e.toString(),
      };
    }
  }

  Future<Map<String, dynamic>> completeAssessmentWithAnswers(
    String token,
    String sessionId,
    List<Map<String, dynamic>> answers,
  ) async {
    try {
      print('Complete assessment with answers: $answers');
      
      final response = await http.post(
        Uri.parse('$baseUrl/assessments/complete/$sessionId'),
        headers: _getAuthHeaders(token),
        body: jsonEncode({
          'answers': answers,
        }),
      );
      
      print('Complete assessment response status: ${response.statusCode}');
      print('Complete assessment response body: ${response.body}');
      
      final responseData = jsonDecode(response.body);
      
      if (response.statusCode == 200) {
        return {
          'success': true,
          'data': responseData['data'],
        };
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Failed to complete assessment',
          'error': responseData['error'],
        };
      }
    } catch (e) {
      print('Complete assessment error: $e');
      return {
        'success': false,
        'message': 'Network error. Please try again.',
        'error': e.toString(),
      };
    }
  }

  Future<Map<String, dynamic>> getAssessmentHistory(String token) async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/assessments/history'),
        headers: _getAuthHeaders(token),
      );
      
      final responseData = jsonDecode(response.body);
      
      if (response.statusCode == 200) {
        return {
          'success': true,
          'data': responseData['data'],
        };
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Failed to get assessment history',
        };
      }
    } catch (e) {
      return {
        'success': false,
        'message': 'Network error. Please try again.',
        'error': e.toString(),
      };
    }
  }

  Future<Map<String, dynamic>> getMatchingStudents(String token, {String? subject, String? classNumber, double? minRating, double? maxRate, int limit = 20, int offset = 0}) async {
    final query = <String, String>{
      'limit': limit.toString(),
      'offset': offset.toString(),
    };
    if (subject != null) query['subject'] = subject;
    if (classNumber != null) query['classNumber'] = classNumber;
    if (minRating != null) query['minRating'] = minRating.toString();
    if (maxRate != null) query['maxRate'] = maxRate.toString();

    return await get('/tutor/matching/students', queryParams: query, token: token);
  }

  Future<Map<String, dynamic>> likeStudent(String token, String studentId) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/tutor/matching/like/$studentId'),
        headers: _getAuthHeaders(token),
      );
      final responseData = jsonDecode(response.body);
      return {
        'success': response.statusCode == 201,
        'data': responseData['data'],
        'message': responseData['message']
      };
    } catch (e) {
      return {'success': false, 'message': 'Network error', 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> pingStudent(String token, String studentId) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/tutor/matching/ping/$studentId'),
        headers: _getAuthHeaders(token),
      );
      final responseData = jsonDecode(response.body);
      return {
        'success': response.statusCode == 201,
        'data': responseData['data'],
        'message': responseData['message']
      };
    } catch (e) {
      return {'success': false, 'message': 'Network error', 'error': e.toString()};
    }
  }

  // Health Check
  Future<bool> checkHealth() async {
    try {
      // Remove /api prefix for health check
      String healthUrl = baseUrl.replaceAll('/api', '') + '/health';
      final response = await http.get(
        Uri.parse(healthUrl),
        headers: _headers,
      );
      return response.statusCode == 200;
    } catch (e) {
      return false;
    }
  }
  
  // Show Toast Message
  void showToast(String message, {bool isError = false}) {
    Fluttertoast.showToast(
      msg: message,
      toastLength: Toast.LENGTH_LONG,
      gravity: ToastGravity.BOTTOM,
      backgroundColor: isError ? const Color(0xFFEF4444) : const Color(0xFF10B981),
      textColor: Colors.white,
      fontSize: 16.0,
    );
  }
}
