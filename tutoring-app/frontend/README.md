# TutorHub - Flutter Mobile App

A mobile-first Flutter application for the 1-on-1 tutoring platform, featuring a streamlined tutor onboarding process.

## Features

- **Single-Step Tutor Registration**: Complete registration in one form submission
- **Mobile-First Design**: Optimized for mobile devices with responsive UI
- **Step-by-Step Onboarding**: 4-step guided registration process
- **Real-time Validation**: Form validation with helpful error messages
- **State Management**: Provider pattern for efficient state management
- **API Integration**: Seamless integration with the backend REST API

## Tutor Onboarding Flow

The app implements a clean, 4-step tutor registration process:

1. **Personal Information** - Name, email, phone, password
2. **Teaching Information** - Subjects and classes to teach
3. **Profile Information** - Qualifications, hourly rate, bio, languages
4. **Review & Submit** - Review all information before submission

## Project Structure

```
lib/
├── core/
│   └── constants/
│       ├── app_colors.dart      # Color scheme and design tokens
│       └── app_strings.dart     # App strings and constants
├── features/
│   └── tutor/
│       └── presentation/
│           └── screens/
│               ├── tutor_onboarding_screen.dart
│               ├── success_screen.dart
│               └── steps/
│                   ├── personal_info_step.dart
│                   ├── teaching_info_step.dart
│                   ├── profile_info_step.dart
│                   └── review_step.dart
├── shared/
│   ├── providers/
│   │   └── tutor_provider.dart  # State management
│   ├── services/
│   │   └── api_service.dart     # API communication
│   └── widgets/
│       ├── custom_text_field.dart
│       ├── multi_select_chip.dart
│       └── dropdown_field.dart
└── main.dart                    # App entry point
```

## Setup Instructions

### Prerequisites

- Flutter SDK (>=3.0.0)
- Dart SDK
- Android Studio / VS Code
- Backend server running on `http://localhost:3000`

### Installation

1. **Clone and navigate to the frontend directory:**
   ```bash
   cd tutoring-app/frontend
   ```

2. **Install dependencies:**
   ```bash
   flutter pub get
   ```

3. **Run the app:**
   ```bash
   flutter run
   ```

### Backend Integration

The app communicates with the backend API endpoints:

- `POST /api/tutor/register` - Complete tutor registration
- `POST /api/tutor/resend-otp` - Resend OTP for phone verification
- `GET /api/tutor/profile` - Get tutor profile (authenticated)
- `PUT /api/tutor/profile` - Update tutor profile (authenticated)
- `GET /api/tutor/status` - Get tutor status (authenticated)

## API Request Format

The registration endpoint expects the following JSON structure:

```json
{
  "phoneNumber": "9876543210",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "password123",
  "subjects": ["Mathematics", "Physics"],
  "classes": [9, 10, 11],
  "qualifications": ["B.Tech Computer Science", "M.Tech"],
  "hourlyRate": 500,
  "experienceYears": 2,
  "bio": "Experienced tutor with 2 years of teaching experience",
  "languages": ["English", "Hindi"],
  "currentOccupation": "Software Engineer",
  "payoutPreference": "WEEKLY"
}
```

## Design System

The app uses a consistent design system with:

- **Colors**: Primary blue (#6366F1), success green (#10B981), error red (#EF4444)
- **Typography**: Inter font family with consistent sizing
- **Spacing**: 4px base unit with consistent spacing scale
- **Components**: Reusable UI components for forms, buttons, and cards

## State Management

The app uses Provider for state management with:

- **TutorProvider**: Manages registration data, current step, loading states
- **Form Validation**: Real-time validation with error handling
- **API Integration**: Handles API calls and response processing

## Key Features

### Form Validation
- Real-time validation with helpful error messages
- Required field validation
- Email format validation
- Phone number validation (10 digits)
- Password strength validation (minimum 8 characters)
- Custom validation for hourly rate (minimum ₹100)

### Multi-Select Components
- Chip-based selection for subjects and classes
- Visual feedback for selected items
- Easy addition/removal of selections

### Responsive Design
- Mobile-first approach
- Consistent spacing and typography
- Touch-friendly interface elements
- Smooth animations and transitions

### Error Handling
- Network error handling
- API error message display
- Toast notifications for user feedback
- Graceful fallbacks for failed operations

## Testing

To test the complete flow:

1. Start the backend server
2. Run the Flutter app
3. Complete the 4-step registration process
4. Verify the success screen displays correctly
5. Check the backend logs for successful registration

## Future Enhancements

- OTP verification flow
- Image upload for profile pictures
- Push notifications
- Offline support
- Advanced form validation
- Accessibility improvements
