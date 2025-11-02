import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:smooth_page_indicator/smooth_page_indicator.dart';

import '../../../../../core/constants/app_colors.dart';
import '../../../../../core/constants/app_strings.dart';
import '../../providers/tutor_provider.dart';
import 'steps/personal_info_step.dart';
import 'steps/teaching_info_step.dart';
import 'steps/profile_info_step.dart';
import 'steps/review_step.dart';
import 'success_screen.dart';

class TutorOnboardingScreen extends StatefulWidget {
  const TutorOnboardingScreen({super.key});

  @override
  State<TutorOnboardingScreen> createState() => _TutorOnboardingScreenState();
}

class _TutorOnboardingScreenState extends State<TutorOnboardingScreen> {
  final PageController _pageController = PageController();
  
  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }
  
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text(AppStrings.tutorOnboardingTitle),
        centerTitle: true,
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: Consumer<TutorProvider>(
          builder: (context, provider, child) {
            if (provider.currentStep > 0) {
              return IconButton(
                icon: const Icon(Icons.arrow_back_ios),
                onPressed: () {
                  provider.previousStep();
                  _pageController.previousPage(
                    duration: const Duration(milliseconds: 300),
                    curve: Curves.easeInOut,
                  );
                },
              );
            }
            return const SizedBox.shrink();
          },
        ),
      ),
      body: Consumer<TutorProvider>(
        builder: (context, provider, child) {
          return Column(
            children: [
              // Progress Indicator
              _buildProgressIndicator(provider),
              
              // Step Content
              Expanded(
                child: PageView(
                  controller: _pageController,
                  physics: const NeverScrollableScrollPhysics(),
                  children: const [
                    PersonalInfoStep(),
                    TeachingInfoStep(),
                    ProfileInfoStep(),
                    ReviewStep(),
                  ],
                ),
              ),
              
              // Navigation Buttons
              _buildNavigationButtons(provider),
            ],
          );
        },
      ),
    );
  }
  
  Widget _buildProgressIndicator(TutorProvider provider) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: Column(
        children: [
          // Step Title
          Text(
            provider.getStepTitle(provider.currentStep),
            style: const TextStyle(
              fontSize: AppFontSizes.xl,
              fontWeight: AppFontWeights.bold,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: AppSpacing.sm),
          
          // Step Description
          Text(
            provider.getStepDescription(provider.currentStep),
            style: const TextStyle(
              fontSize: AppFontSizes.md,
              color: AppColors.textSecondary,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: AppSpacing.lg),
          
          // Page Indicator
          SmoothPageIndicator(
            controller: _pageController,
            count: 4,
            effect: const WormEffect(
              dotColor: AppColors.border,
              activeDotColor: AppColors.primary,
              dotHeight: 8,
              dotWidth: 8,
              spacing: 12,
            ),
          ),
        ],
      ),
    );
  }
  
  Widget _buildNavigationButtons(TutorProvider provider) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.lg),
      decoration: const BoxDecoration(
        color: AppColors.surface,
        boxShadow: [
          BoxShadow(
            color: AppColors.shadowLight,
            blurRadius: 10,
            offset: Offset(0, -2),
          ),
        ],
      ),
      child: Row(
        children: [
          // Previous Button
          if (provider.currentStep > 0)
            Expanded(
              child: OutlinedButton(
                onPressed: () {
                  provider.previousStep();
                  _pageController.previousPage(
                    duration: const Duration(milliseconds: 300),
                    curve: Curves.easeInOut,
                  );
                },
                style: OutlinedButton.styleFrom(
                  side: const BorderSide(color: AppColors.border),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(AppBorderRadius.md),
                  ),
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
                child: const Text(
                  AppStrings.previous,
                  style: TextStyle(
                    color: AppColors.textPrimary,
                    fontWeight: AppFontWeights.semiBold,
                  ),
                ),
              ),
            ),
          
          if (provider.currentStep > 0) const SizedBox(width: AppSpacing.md),
          
          // Next/Submit Button
          Expanded(
            flex: provider.currentStep > 0 ? 1 : 2,
            child: ElevatedButton(
              onPressed: provider.isSubmitting ? null : () => _handleNext(provider),
              child: provider.isSubmitting
                  ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                      ),
                    )
                  : Text(
                      provider.currentStep == 3 ? AppStrings.submit : AppStrings.next,
                      style: const TextStyle(
                        fontWeight: AppFontWeights.semiBold,
                      ),
                    ),
            ),
          ),
        ],
      ),
    );
  }
  
  Future<void> _handleNext(TutorProvider provider) async {
    // Validate current step
    if (!provider.validateStep(provider.currentStep)) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please fill in all required fields'),
          backgroundColor: AppColors.error,
        ),
      );
      return;
    }
    
    // If it's the last step, submit the form
    if (provider.currentStep == 3) {
      final success = await provider.registerTutor();
      if (success && mounted) {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(
            builder: (context) => const SuccessScreen(),
          ),
        );
      }
      return;
    }
    
    // Move to next step
    provider.nextStep();
    _pageController.nextPage(
      duration: const Duration(milliseconds: 300),
      curve: Curves.easeInOut,
    );
  }
}
