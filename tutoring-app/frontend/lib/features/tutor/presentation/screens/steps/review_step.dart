import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../../../../../core/constants/app_colors.dart';
import '../../../providers/tutor_provider.dart';

class ReviewStep extends StatelessWidget {
  const ReviewStep({super.key});

  @override
  Widget build(BuildContext context) {
    return Consumer<TutorProvider>(
      builder: (context, provider, child) {
        final data = provider.registrationData;
        
        return SingleChildScrollView(
          padding: const EdgeInsets.all(AppSpacing.lg),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Title
              const Text(
                'Review your information',
                style: TextStyle(
                  fontSize: AppFontSizes.xxl,
                  fontWeight: AppFontWeights.bold,
                  color: AppColors.textPrimary,
                ),
              ),
              const SizedBox(height: AppSpacing.sm),
              const Text(
                'Please review all your information before submitting',
                style: TextStyle(
                  fontSize: AppFontSizes.md,
                  color: AppColors.textSecondary,
                ),
              ),
              const SizedBox(height: AppSpacing.xl),
              
              // Personal Information
              _buildSection(
                'Personal Information',
                [
                  _buildInfoRow('Name', '${data['firstName']} ${data['lastName']}'),
                  _buildInfoRow('Email', data['email']),
                  _buildInfoRow('Phone', data['phoneNumber']),
                ],
              ),
              const SizedBox(height: AppSpacing.lg),
              
              // Teaching Information
              _buildSection(
                'Teaching Information',
                [
                  _buildInfoRow('Subjects', (data['subjects'] as List?)?.join(', ') ?? ''),
                  _buildInfoRow('Classes', (data['classes'] as List?)?.map((e) => 'Class $e').join(', ') ?? ''),
                ],
              ),
              const SizedBox(height: AppSpacing.lg),
              
              // Profile Information
              _buildSection(
                'Profile Information',
                [
                  _buildInfoRow('Qualifications', (data['qualifications'] as List?)?.join(', ') ?? ''),
                  _buildInfoRow('Hourly Rate', '₹${data['hourlyRate']}'),
                  _buildInfoRow('Experience', '${data['experienceYears']} years'),
                  _buildInfoRow('Languages', (data['languages'] as List?)?.join(', ') ?? ''),
                  _buildInfoRow('Occupation', data['currentOccupation'] ?? ''),
                  _buildInfoRow('Payout Preference', data['payoutPreference'] ?? ''),
                ],
              ),
              const SizedBox(height: AppSpacing.lg),
              
              // Bio
              if (data['bio'] != null && data['bio'].toString().isNotEmpty)
                _buildSection(
                  'Bio',
                  [
                    _buildInfoRow('Description', data['bio'], isMultiline: true),
                  ],
                ),
              
              const SizedBox(height: AppSpacing.xl),
              
              // Terms and Conditions
              _buildTermsAndConditions(),
            ],
          ),
        );
      },
    );
  }
  
  Widget _buildSection(String title, List<Widget> children) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.lg),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(AppBorderRadius.md),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(
              fontSize: AppFontSizes.lg,
              fontWeight: AppFontWeights.semiBold,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          ...children,
        ],
      ),
    );
  }
  
  Widget _buildInfoRow(String label, String value, {bool isMultiline = false}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: AppSpacing.sm),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: AppFontSizes.sm,
              fontWeight: AppFontWeights.medium,
              color: AppColors.textSecondary,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            value,
            style: TextStyle(
              fontSize: AppFontSizes.md,
              color: AppColors.textPrimary,
              height: isMultiline ? 1.4 : 1.2,
            ),
          ),
        ],
      ),
    );
  }
  
  Widget _buildTermsAndConditions() {
    return Container(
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
                Icons.info_outline,
                color: AppColors.info,
                size: 20,
              ),
              SizedBox(width: AppSpacing.sm),
              Text(
                'Terms & Conditions',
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
            'By submitting this application, you agree to our terms of service and privacy policy. Your application will be reviewed by our team and you will be notified of the status within 2-3 business days.',
            style: TextStyle(
              fontSize: AppFontSizes.sm,
              color: AppColors.textSecondary,
              height: 1.4,
            ),
          ),
        ],
      ),
    );
  }
}
