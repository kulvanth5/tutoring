import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/constants/app_strings.dart';
import '../../providers/tutor_provider.dart';
import 'assessment_test_screen.dart';

class AssessmentInvitationScreen extends StatelessWidget {
  const AssessmentInvitationScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: SingleChildScrollView(
          padding: EdgeInsets.symmetric(
            horizontal: MediaQuery.of(context).size.width > 768 ? 32.0 : 24.0,
            vertical: MediaQuery.of(context).size.width > 768 ? 32.0 : 24.0,
          ),
          child: ConstrainedBox(
            constraints: BoxConstraints(
              minHeight: MediaQuery.of(context).size.height - 
                         MediaQuery.of(context).padding.top - 
                         MediaQuery.of(context).padding.bottom - 48,
            ),
            child: Column(
              children: [
                SizedBox(height: MediaQuery.of(context).size.width > 768 ? 60 : 40),
              
              // Success Icon
              Container(
                width: 120,
                height: 120,
                decoration: BoxDecoration(
                  color: AppColors.primary.withOpacity(0.1),
                  shape: BoxShape.circle,
                ),
                child: const Icon(
                  Icons.check_circle_outline,
                  size: 60,
                  color: AppColors.primary,
                ),
              ),
              
              const SizedBox(height: 32),
              
              // Title
              Text(
                'Registration Complete!',
                style: TextStyle(
                  fontSize: MediaQuery.of(context).size.width > 768 ? 32 : 28,
                  fontWeight: FontWeight.bold,
                  color: AppColors.textPrimary,
                ),
                textAlign: TextAlign.center,
              ),
              
              SizedBox(height: MediaQuery.of(context).size.width > 768 ? 20 : 16),
              
              // Subtitle
              Text(
                'Welcome to TutorHub!',
                style: TextStyle(
                  fontSize: MediaQuery.of(context).size.width > 768 ? 20 : 18,
                  color: AppColors.textSecondary,
                ),
                textAlign: TextAlign.center,
              ),
              
              SizedBox(height: MediaQuery.of(context).size.width > 768 ? 50 : 40),
              
              // Assessment Card
              Container(
                padding: EdgeInsets.all(MediaQuery.of(context).size.width > 768 ? 32 : 24),
                decoration: BoxDecoration(
                  color: AppColors.surface,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(
                    color: AppColors.border,
                    width: 1,
                  ),
                ),
                child: Column(
                  children: [
                    Icon(
                      Icons.quiz_outlined,
                      size: MediaQuery.of(context).size.width > 768 ? 56 : 48,
                      color: AppColors.primary,
                    ),
                    
                    SizedBox(height: MediaQuery.of(context).size.width > 768 ? 20 : 16),
                    
                    Text(
                      'Assessment Required',
                      style: TextStyle(
                        fontSize: MediaQuery.of(context).size.width > 768 ? 24 : 20,
                        fontWeight: FontWeight.bold,
                        color: AppColors.textPrimary,
                      ),
                      textAlign: TextAlign.center,
                    ),
                    
                    SizedBox(height: MediaQuery.of(context).size.width > 768 ? 16 : 12),
                    
                    Text(
                      'To ensure quality tutoring, you need to take an assessment for your chosen subjects and classes.',
                      style: TextStyle(
                        fontSize: MediaQuery.of(context).size.width > 768 ? 18 : 16,
                        color: AppColors.textSecondary,
                        height: 1.5,
                      ),
                      textAlign: TextAlign.center,
                    ),
                    
                    SizedBox(height: MediaQuery.of(context).size.width > 768 ? 24 : 20),
                    
                    // Assessment Details
                    Container(
                      padding: EdgeInsets.all(MediaQuery.of(context).size.width > 768 ? 20 : 16),
                      decoration: BoxDecoration(
                        color: AppColors.background,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: AppColors.border,
                          width: 1,
                        ),
                      ),
                      child: Column(
                        children: [
                          _buildDetailRow(
                            Icons.timer_outlined,
                            'Duration',
                            '15 minutes',
                          ),
                          SizedBox(height: MediaQuery.of(context).size.width > 768 ? 16 : 12),
                          _buildDetailRow(
                            Icons.quiz_outlined,
                            'Questions',
                            '15 questions',
                          ),
                          SizedBox(height: MediaQuery.of(context).size.width > 768 ? 16 : 12),
                          _buildDetailRow(
                            Icons.school_outlined,
                            'Subjects',
                            _getSubjectsText(context),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              
              SizedBox(height: MediaQuery.of(context).size.width > 768 ? 60 : 40),
              
              // Start Assessment Button
              SizedBox(
                width: double.infinity,
                height: MediaQuery.of(context).size.width > 768 ? 64 : 56,
                child: ElevatedButton(
                  onPressed: () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (context) => const AssessmentTestScreen(),
                      ),
                    );
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primary,
                    foregroundColor: Colors.white,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                    elevation: 0,
                  ),
                  child: Text(
                    'Start Assessment',
                    style: TextStyle(
                      fontSize: MediaQuery.of(context).size.width > 768 ? 20 : 18,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              ),
              
              SizedBox(height: MediaQuery.of(context).size.width > 768 ? 20 : 16),
              
              // Skip for now button
              TextButton(
                onPressed: () {
                  // Navigate to dashboard or home
                  Navigator.pushNamedAndRemoveUntil(
                    context,
                    '/tutor-dashboard',
                    (route) => false,
                  );
                },
                child: Text(
                  'Skip for now',
                  style: TextStyle(
                    fontSize: MediaQuery.of(context).size.width > 768 ? 18 : 16,
                    color: AppColors.textSecondary,
                  ),
                ),
              ),
              
              SizedBox(height: MediaQuery.of(context).size.width > 768 ? 32 : 20),
            ],
          ),
        ),
      ),
      ),
    );
  }

  Widget _buildDetailRow(IconData icon, String label, String value) {
    return Builder(
      builder: (context) {
        final isDesktop = MediaQuery.of(context).size.width > 768;
        return Row(
          children: [
            Icon(
              icon,
              size: isDesktop ? 24 : 20,
              color: AppColors.primary,
            ),
            SizedBox(width: isDesktop ? 16 : 12),
            Text(
              label,
              style: TextStyle(
                fontSize: isDesktop ? 16 : 14,
                fontWeight: FontWeight.w500,
                color: AppColors.textPrimary,
              ),
            ),
            const Spacer(),
            Flexible(
              child: Text(
                value,
                style: TextStyle(
                  fontSize: isDesktop ? 16 : 14,
                  color: AppColors.textSecondary,
                ),
                textAlign: TextAlign.end,
              ),
            ),
          ],
        );
      },
    );
  }

  String _getSubjectsText(BuildContext context) {
    final tutorProvider = Provider.of<TutorProvider>(context, listen: false);
    final subjects = tutorProvider.tutorData['subjects'] as List<String>? ?? [];
    
    if (subjects.isEmpty) return 'Not specified';
    if (subjects.length <= 2) return subjects.join(', ');
    return '${subjects.take(2).join(', ')} +${subjects.length - 2} more';
  }
}

