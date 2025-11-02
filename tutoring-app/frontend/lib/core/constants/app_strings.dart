class AppStrings {
  // App Info
  static const String appName = 'TutorHub';
  static const String appTagline = 'Connect with expert tutors';
  
  // Tutor Onboarding
  static const String tutorOnboardingTitle = 'Become a Tutor';
  static const String tutorOnboardingSubtitle = 'Share your knowledge and earn money teaching students';
  
  // Registration Steps
  static const String personalInfo = 'Personal Information';
  static const String teachingInfo = 'Teaching Information';
  static const String profileInfo = 'Profile Information';
  static const String reviewInfo = 'Review & Submit';
  
  // Form Labels
  static const String firstName = 'First Name';
  static const String lastName = 'Last Name';
  static const String email = 'Email Address';
  static const String phoneNumber = 'Phone Number';
  static const String password = 'Password';
  static const String confirmPassword = 'Confirm Password';
  static const String subjects = 'Subjects You Teach';
  static const String classes = 'Classes You Teach';
  static const String qualifications = 'Qualifications';
  static const String hourlyRate = 'Hourly Rate (₹)';
  static const String experienceYears = 'Years of Experience';
  static const String bio = 'Bio';
  static const String languages = 'Languages';
  static const String currentOccupation = 'Current Occupation';
  static const String payoutPreference = 'Payout Preference';
  
  // Placeholders
  static const String firstNameHint = 'Enter your first name';
  static const String lastNameHint = 'Enter your last name';
  static const String emailHint = 'Enter your email address';
  static const String phoneHint = 'Enter your phone number';
  static const String passwordHint = 'Enter your password';
  static const String confirmPasswordHint = 'Confirm your password';
  static const String bioHint = 'Tell students about yourself...';
  static const String occupationHint = 'e.g., Software Engineer, Teacher';
  
  // Buttons
  static const String next = 'Next';
  static const String previous = 'Previous';
  static const String submit = 'Submit Application';
  static const String register = 'Register as Tutor';
  static const String resendOtp = 'Resend OTP';
  static const String verifyOtp = 'Verify OTP';
  
  // Validation Messages
  static const String requiredField = 'This field is required';
  static const String invalidEmail = 'Please enter a valid email';
  static const String invalidPhone = 'Please enter a valid phone number';
  static const String passwordTooShort = 'Password must be at least 8 characters';
  static const String passwordsDoNotMatch = 'Passwords do not match';
  static const String selectAtLeastOne = 'Please select at least one option';
  static const String minHourlyRate = 'Minimum hourly rate is ₹100';
  
  // Success Messages
  static const String registrationSuccess = 'Registration successful!';
  static const String otpSent = 'OTP sent to your phone';
  static const String otpVerified = 'Phone number verified';
  
  // Error Messages
  static const String registrationFailed = 'Registration failed';
  static const String networkError = 'Network error. Please try again';
  static const String phoneAlreadyRegistered = 'Phone number already registered';
  static const String emailAlreadyRegistered = 'Email already registered';
  static const String invalidOtp = 'Invalid OTP';
  
  // Subjects
  static const List<String> availableSubjects = [
    'Mathematics',
    'Physics',
    'Chemistry',
    'Biology',
    'English',
    'Hindi',
    'History',
    'Geography',
    'Economics',
    'Computer Science',
    'Accountancy',
    'Business Studies',
  ];
  
  // Classes
  static const List<int> availableClasses = [6, 7, 8, 9, 10, 11, 12];
  
  // Languages
  static const List<String> availableLanguages = [
    'English',
    'Hindi',
    'Bengali',
    'Telugu',
    'Marathi',
    'Tamil',
    'Gujarati',
    'Kannada',
    'Malayalam',
    'Punjabi',
  ];
  
  // Payment Preferences
  static const List<String> paymentPreferences = [
    'PER_SESSION',
    'PER_WEEK',
    'PER_MONTH',
  ];
  
  // Payout Preferences (must match backend enum: DAILY, WEEKLY, MONTHLY)
  static const List<String> payoutPreferences = [
    'DAILY',
    'WEEKLY',
    'MONTHLY',
  ];
}
