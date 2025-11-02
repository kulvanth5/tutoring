import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../../../../../core/constants/app_colors.dart';
import '../../../../../../core/constants/app_strings.dart';
import '../../../providers/tutor_provider.dart';
import '../../../../../../shared/widgets/multi_select_chip.dart';

class TeachingInfoStep extends StatefulWidget {
  const TeachingInfoStep({super.key});

  @override
  State<TeachingInfoStep> createState() => _TeachingInfoStepState();
}

class _TeachingInfoStepState extends State<TeachingInfoStep> {
  List<String> _selectedSubjects = [];
  List<int> _selectedClasses = [];
  
  @override
  void initState() {
    super.initState();
    _loadExistingData();
  }
  
  void _loadExistingData() {
    final provider = Provider.of<TutorProvider>(context, listen: false);
    final data = provider.registrationData;
    
    _selectedSubjects = List<String>.from(data['subjects'] ?? []);
    _selectedClasses = List<int>.from(data['classes'] ?? []);
  }
  
  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Title
          const Text(
            'What do you teach?',
            style: TextStyle(
              fontSize: AppFontSizes.xxl,
              fontWeight: AppFontWeights.bold,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: AppSpacing.sm),
          const Text(
            'Select the subjects and classes you want to teach',
            style: TextStyle(
              fontSize: AppFontSizes.md,
              color: AppColors.textSecondary,
            ),
          ),
          const SizedBox(height: AppSpacing.xl),
          
          // Subjects Section
          _buildSubjectsSection(),
          const SizedBox(height: AppSpacing.xl),
          
          // Classes Section
          _buildClassesSection(),
        ],
      ),
    );
  }
  
  Widget _buildSubjectsSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Subjects',
          style: TextStyle(
            fontSize: AppFontSizes.lg,
            fontWeight: AppFontWeights.semiBold,
            color: AppColors.textPrimary,
          ),
        ),
        const SizedBox(height: AppSpacing.sm),
        const Text(
          'Select all subjects you can teach',
          style: TextStyle(
            fontSize: AppFontSizes.sm,
            color: AppColors.textSecondary,
          ),
        ),
        const SizedBox(height: AppSpacing.md),
        
        MultiSelectChip(
          options: AppStrings.availableSubjects,
          selectedOptions: _selectedSubjects,
          onSelectionChanged: (selected) {
            setState(() {
              _selectedSubjects = selected;
            });
            _updateData();
          },
        ),
        
        if (_selectedSubjects.isEmpty)
          const Padding(
            padding: EdgeInsets.only(top: 8),
            child: Text(
              'Please select at least one subject',
              style: TextStyle(
                color: AppColors.error,
                fontSize: 12,
              ),
            ),
          ),
      ],
    );
  }
  
  Widget _buildClassesSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Classes',
          style: TextStyle(
            fontSize: AppFontSizes.lg,
            fontWeight: AppFontWeights.semiBold,
            color: AppColors.textPrimary,
          ),
        ),
        const SizedBox(height: AppSpacing.sm),
        const Text(
          'Select all classes you want to teach',
          style: TextStyle(
            fontSize: AppFontSizes.sm,
            color: AppColors.textSecondary,
          ),
        ),
        const SizedBox(height: AppSpacing.md),
        
        MultiSelectChip(
          options: AppStrings.availableClasses.map((e) => 'Class $e').toList(),
          selectedOptions: _selectedClasses.map((e) => 'Class $e').toList(),
          onSelectionChanged: (selected) {
            setState(() {
              _selectedClasses = selected.map((e) => int.parse(e.replaceAll('Class ', ''))).toList();
            });
            _updateData();
          },
        ),
        
        if (_selectedClasses.isEmpty)
          const Padding(
            padding: EdgeInsets.only(top: 8),
            child: Text(
              'Please select at least one class',
              style: TextStyle(
                color: AppColors.error,
                fontSize: 12,
              ),
            ),
          ),
      ],
    );
  }
  
  void _updateData() {
    final provider = Provider.of<TutorProvider>(context, listen: false);
    provider.updateRegistrationData({
      'subjects': _selectedSubjects,
      'classes': _selectedClasses,
    });
  }
}
