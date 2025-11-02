import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../../../core/constants/app_colors.dart';
import '../../providers/tutor_provider.dart';
import 'assessment_invitation_screen.dart';

class SuccessScreen extends StatelessWidget {
  const SuccessScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Consumer<TutorProvider>(
      builder: (context, provider, child) {
        final userData = provider.successData?['user'];
        final tutorData = provider.successData?['tutor'];
        
        return Scaffold(
          backgroundColor: AppColors.background,
          body: SafeArea(
            child: Column(
              children: [
                Expanded(
                  child: SingleChildScrollView(
                    padding: EdgeInsets.symmetric(
                      horizontal: MediaQuery.of(context).size.width > 768 ? AppSpacing.xxl : AppSpacing.lg,
                      vertical: AppSpacing.lg,
                    ),
                    child: ConstrainedBox(
                      constraints: BoxConstraints(
                        maxWidth: MediaQuery.of(context).size.width > 768 ? 600 : double.infinity,
                      ),
                      child: Column(
                      children: [
                  // Success Icon
                  Container(
                    width: 120,
                    height: 120,
                    decoration: BoxDecoration(
                      color: AppColors.success.withOpacity(0.1),
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(
                      Icons.check_circle,
                      size: 60,
                      color: AppColors.success,
                    ),
                  ),
                  const SizedBox(height: AppSpacing.xl),
                  
                  // Success Title
                  const Text(
                    'Registration Successful!',
                    style: TextStyle(
                      fontSize: AppFontSizes.xxxl,
                      fontWeight: AppFontWeights.bold,
                      color: AppColors.textPrimary,
                    ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: AppSpacing.md),
                  
                  // Success Message
                  const Text(
                    'Welcome to TutorHub! Your application has been submitted successfully.',
                    style: TextStyle(
                      fontSize: AppFontSizes.lg,
                      color: AppColors.textSecondary,
                      height: 1.5,
                    ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: AppSpacing.xl),
                  
                  // User Info Card
                  if (userData != null && tutorData != null)
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(AppSpacing.lg),
                      decoration: BoxDecoration(
                        color: AppColors.surface,
                        borderRadius: BorderRadius.circular(AppBorderRadius.md),
                        border: Border.all(color: AppColors.border),
                        boxShadow: [
                          BoxShadow(
                            color: AppColors.shadowLight,
                            blurRadius: 10,
                            offset: const Offset(0, 2),
                          ),
                        ],
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Your Account Details',
                            style: TextStyle(
                              fontSize: AppFontSizes.lg,
                              fontWeight: AppFontWeights.semiBold,
                              color: AppColors.textPrimary,
                            ),
                          ),
                          const SizedBox(height: AppSpacing.md),
                          
                          _buildInfoRow('Name', '${userData['firstName']} ${userData['lastName']}'),
                          _buildInfoRow('Email', userData['email']),
                          _buildInfoRow('Phone', userData['phone']),
                          _buildInfoRow('Tutor ID', tutorData['id']),
                          _buildInfoRow('Subjects', (tutorData['subjects'] as List?)?.join(', ') ?? ''),
                          _buildInfoRow('Hourly Rate', '₹${tutorData['hourlyRate']}'),
                        ],
                      ),
                    ),
                  
                  const SizedBox(height: AppSpacing.xl),
                  
                  // Next Steps
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(AppSpacing.lg),
                    decoration: BoxDecoration(
                      color: AppColors.info.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(AppBorderRadius.md),
                      border: Border.all(color: AppColors.info.withOpacity(0.3)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Row(
                          children: [
                            Icon(
                              Icons.schedule,
                              color: AppColors.info,
                              size: 20,
                            ),
                            SizedBox(width: AppSpacing.sm),
                            Text(
                              'What happens next?',
                              style: TextStyle(
                                fontSize: AppFontSizes.md,
                                fontWeight: AppFontWeights.semiBold,
                                color: AppColors.info,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: AppSpacing.sm),
                        const Text(
                          '1. Our team will review your application\n'
                          '2. You will receive an email confirmation\n'
                          '3. We will contact you within 2-3 business days\n'
                          '4. Once approved, you can start teaching!',
                          style: TextStyle(
                            fontSize: AppFontSizes.sm,
                            color: AppColors.textSecondary,
                            height: 1.4,
                          ),
                        ),
                      ],
                    ),
                  ),
                  
                        const SizedBox(height: AppSpacing.xl), // Extra bottom spacing
                      ],
                      ),
                    ),
                  ),
                ),
                
                // Fixed button at bottom - Responsive for desktop
                Container(
                  padding: EdgeInsets.symmetric(
                    horizontal: AppSpacing.lg,
                    vertical: MediaQuery.of(context).size.width > 768 ? AppSpacing.xl : AppSpacing.lg,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.surface,
                    boxShadow: [
                      BoxShadow(
                        color: AppColors.shadowLight,
                        blurRadius: 10,
                        offset: const Offset(0, -2),
                      ),
                    ],
                  ),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      SizedBox(
                        width: double.infinity,
                        height: MediaQuery.of(context).size.width > 768 ? 64 : 56,
                        child: ElevatedButton(
                          onPressed: () {
                            // Navigate to assessment invitation
                            Navigator.push(
                              context,
                              MaterialPageRoute(
                                builder: (context) => const AssessmentInvitationScreen(),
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
                            'Continue to Assessment',
                            style: TextStyle(
                              fontSize: MediaQuery.of(context).size.width > 768 ? 20 : 18,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      ),
                      SizedBox(height: MediaQuery.of(context).size.width > 768 ? AppSpacing.lg : AppSpacing.md),
                      SizedBox(
                        width: double.infinity,
                        height: MediaQuery.of(context).size.width > 768 ? 56 : 48,
                        child: OutlinedButton(
                          onPressed: () {
                            provider.clearRegistrationData();
                            Navigator.of(context).pushReplacementNamed('/tutor-onboarding');
                          },
                          style: OutlinedButton.styleFrom(
                            side: const BorderSide(color: AppColors.border),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(AppBorderRadius.md),
                            ),
                            padding: EdgeInsets.symmetric(
                              vertical: MediaQuery.of(context).size.width > 768 ? 18 : 16,
                            ),
                          ),
                          child: Text(
                            'Register Another Tutor',
                            style: TextStyle(
                              color: AppColors.textPrimary,
                              fontWeight: AppFontWeights.semiBold,
                              fontSize: MediaQuery.of(context).size.width > 768 ? 18 : 16,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }
  
  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: AppSpacing.sm),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 100,
            child: Text(
              '$label:',
              style: const TextStyle(
                fontSize: AppFontSizes.sm,
                fontWeight: AppFontWeights.medium,
                color: AppColors.textSecondary,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(
                fontSize: AppFontSizes.sm,
                color: AppColors.textPrimary,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
