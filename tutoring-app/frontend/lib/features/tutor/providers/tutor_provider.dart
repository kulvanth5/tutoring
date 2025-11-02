import 'package:flutter/material.dart';
import '../../../shared/services/api_service.dart';

class TutorProvider extends ChangeNotifier {
  final ApiService _apiService = ApiService();
  
  // Registration Data
  Map<String, dynamic> _registrationData = {};
  
  // Loading States
  bool _isLoading = false;
  bool _isSubmitting = false;
  
  // Current Step
  int _currentStep = 0;
  
  // Error Messages
  String? _errorMessage;
  
  // Success Data
  Map<String, dynamic>? _successData;
  
  // Authentication Token
  String? _authToken;
  
  // Getters
  Map<String, dynamic> get registrationData => _registrationData;
  Map<String, dynamic> get tutorData => _registrationData; // Alias for compatibility
  bool get isLoading => _isLoading;
  bool get isSubmitting => _isSubmitting;
  int get currentStep => _currentStep;
  String? get errorMessage => _errorMessage;
  Map<String, dynamic>? get successData => _successData;
  String? get authToken => _authToken;
  
  // Step Management
  void nextStep() {
    if (_currentStep < 3) {
      _currentStep++;
      notifyListeners();
    }
  }
  
  void previousStep() {
    if (_currentStep > 0) {
      _currentStep--;
      notifyListeners();
    }
  }
  
  void goToStep(int step) {
    if (step >= 0 && step <= 3) {
      _currentStep = step;
      notifyListeners();
    }
  }
  
  // Data Management
  void updateRegistrationData(Map<String, dynamic> data) {
    _registrationData.addAll(data);
    notifyListeners();
  }
  
  void setRegistrationData(Map<String, dynamic> data) {
    _registrationData = data;
    notifyListeners();
  }
  
  void clearRegistrationData() {
    _registrationData.clear();
    _currentStep = 0;
    _errorMessage = null;
    _successData = null;
    _authToken = null;
    notifyListeners();
  }
  
  // Registration Process
  Future<bool> registerTutor() async {
    _isSubmitting = true;
    _errorMessage = null;
    notifyListeners();
    
    try {
      final result = await _apiService.registerTutor(_registrationData);
      
      if (result['success']) {
        _successData = result['data'];
        // Store auth token if available
        if (result['data']?['token'] != null) {
          _authToken = result['data']['token'];
        }
        _apiService.showToast(result['message']);
        return true;
      } else {
        _errorMessage = result['message'];
        _apiService.showToast(result['message'], isError: true);
        return false;
      }
    } catch (e) {
      _errorMessage = 'Registration failed. Please try again.';
      _apiService.showToast(_errorMessage!, isError: true);
      return false;
    } finally {
      _isSubmitting = false;
      notifyListeners();
    }
  }
  
  // Resend OTP
  Future<bool> resendOtp() async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();
    
    try {
      final phoneNumber = _registrationData['phoneNumber'];
      if (phoneNumber == null) {
        _errorMessage = 'Phone number not found';
        return false;
      }
      
      final result = await _apiService.resendOtp(phoneNumber);
      
      if (result['success']) {
        _apiService.showToast(result['message']);
        return true;
      } else {
        _errorMessage = result['message'];
        _apiService.showToast(result['message'], isError: true);
        return false;
      }
    } catch (e) {
      _errorMessage = 'Failed to resend OTP. Please try again.';
      _apiService.showToast(_errorMessage!, isError: true);
      return false;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }
  
  // Validation
  bool validateStep(int step) {
    switch (step) {
      case 0: // Personal Information
        return _registrationData['firstName'] != null &&
               _registrationData['lastName'] != null &&
               _registrationData['email'] != null &&
               _registrationData['phoneNumber'] != null &&
               _registrationData['password'] != null;
      
      case 1: // Teaching Information
        return _registrationData['subjects'] != null &&
               _registrationData['subjects'].isNotEmpty &&
               _registrationData['classes'] != null &&
               _registrationData['classes'].isNotEmpty;
      
      case 2: // Profile Information
        return _registrationData['qualifications'] != null &&
               _registrationData['qualifications'].isNotEmpty &&
               _registrationData['hourlyRate'] != null &&
               _registrationData['hourlyRate'] >= 100;
      
      case 3: // Review
        return true; // All data should be validated by now
      
      default:
        return false;
    }
  }
  
  // Get Step Title
  String getStepTitle(int step) {
    switch (step) {
      case 0:
        return 'Personal Information';
      case 1:
        return 'Teaching Information';
      case 2:
        return 'Profile Information';
      case 3:
        return 'Review & Submit';
      default:
        return '';
    }
  }
  
  // Get Step Description
  String getStepDescription(int step) {
    switch (step) {
      case 0:
        return 'Tell us about yourself';
      case 1:
        return 'What subjects and classes do you teach?';
      case 2:
        return 'Complete your teaching profile';
      case 3:
        return 'Review your information before submitting';
      default:
        return '';
    }
  }
  
  // Clear Error
  void clearError() {
    _errorMessage = null;
    notifyListeners();
  }
}
