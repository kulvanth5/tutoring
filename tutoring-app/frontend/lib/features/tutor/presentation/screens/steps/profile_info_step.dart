import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';

import '../../../../../../core/constants/app_colors.dart';
import '../../../../../../core/constants/app_strings.dart';
import '../../../providers/tutor_provider.dart';
import '../../../../../../shared/widgets/custom_text_field.dart';
import '../../../../../../shared/widgets/multi_select_chip.dart';
import '../../../../../../shared/widgets/dropdown_field.dart';

class ProfileInfoStep extends StatefulWidget {
  const ProfileInfoStep({super.key});

  @override
  State<ProfileInfoStep> createState() => _ProfileInfoStepState();
}

class _ProfileInfoStepState extends State<ProfileInfoStep> {
  final _qualificationsController = TextEditingController();
  final _hourlyRateController = TextEditingController();
  final _experienceController = TextEditingController();
  final _bioController = TextEditingController();
  final _occupationController = TextEditingController();
  
  List<String> _selectedLanguages = [];
  String _selectedPayoutPreference = 'DAILY';
  
  @override
  void initState() {
    super.initState();
    _loadExistingData();
  }
  
  void _loadExistingData() {
    final provider = Provider.of<TutorProvider>(context, listen: false);
    final data = provider.registrationData;
    
    _qualificationsController.text = (data['qualifications'] ?? []).join(', ');
    _hourlyRateController.text = data['hourlyRate']?.toString() ?? '';
    _experienceController.text = data['experienceYears']?.toString() ?? '0';
    _bioController.text = data['bio'] ?? '';
    _occupationController.text = data['currentOccupation'] ?? '';
    _selectedLanguages = List<String>.from(data['languages'] ?? []);
    _selectedPayoutPreference = data['payoutPreference'] ?? 'DAILY';
  }
  
  @override
  void dispose() {
    _qualificationsController.dispose();
    _hourlyRateController.dispose();
    _experienceController.dispose();
    _bioController.dispose();
    _occupationController.dispose();
    super.dispose();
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
            'Complete your profile',
            style: TextStyle(
              fontSize: AppFontSizes.xxl,
              fontWeight: AppFontWeights.bold,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: AppSpacing.sm),
          const Text(
            'Tell students about your qualifications and experience',
            style: TextStyle(
              fontSize: AppFontSizes.md,
              color: AppColors.textSecondary,
            ),
          ),
          const SizedBox(height: AppSpacing.xl),
          
          // Qualifications
          CustomTextField(
            controller: _qualificationsController,
            label: AppStrings.qualifications,
            hint: 'e.g., B.Tech Computer Science, M.Tech',
            maxLines: 2,
            validator: (value) {
              if (value == null || value.isEmpty) {
                return AppStrings.requiredField;
              }
              return null;
            },
            onChanged: (value) => _updateData(),
          ),
          const SizedBox(height: AppSpacing.lg),
          
          // Hourly Rate and Experience Row
          Row(
            children: [
              Expanded(
                child: CustomTextField(
                  controller: _hourlyRateController,
                  label: AppStrings.hourlyRate,
                  hint: '500',
                  keyboardType: TextInputType.number,
                  inputFormatters: [
                    FilteringTextInputFormatter.digitsOnly,
                  ],
                  validator: (value) {
                    if (value == null || value.isEmpty) {
                      return AppStrings.requiredField;
                    }
                    final rate = int.tryParse(value);
                    if (rate == null || rate < 100) {
                      return AppStrings.minHourlyRate;
                    }
                    return null;
                  },
                  onChanged: (value) => _updateData(),
                ),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: CustomTextField(
                  controller: _experienceController,
                  label: AppStrings.experienceYears,
                  hint: '0',
                  keyboardType: TextInputType.number,
                  inputFormatters: [
                    FilteringTextInputFormatter.digitsOnly,
                  ],
                  onChanged: (value) => _updateData(),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.lg),
          
          // Bio
          CustomTextField(
            controller: _bioController,
            label: AppStrings.bio,
            hint: AppStrings.bioHint,
            maxLines: 4,
            onChanged: (value) => _updateData(),
          ),
          const SizedBox(height: AppSpacing.lg),
          
          // Languages
          _buildLanguagesSection(),
          const SizedBox(height: AppSpacing.lg),
          
          // Current Occupation
          CustomTextField(
            controller: _occupationController,
            label: AppStrings.currentOccupation,
            hint: AppStrings.occupationHint,
            onChanged: (value) => _updateData(),
          ),
          const SizedBox(height: AppSpacing.lg),
          
          // Payout Preference
          DropdownField(
            label: AppStrings.payoutPreference,
            value: _selectedPayoutPreference,
            items: AppStrings.payoutPreferences,
            onChanged: (value) {
              setState(() {
                _selectedPayoutPreference = value!;
              });
              _updateData();
            },
          ),
        ],
      ),
    );
  }
  
  Widget _buildLanguagesSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          AppStrings.languages,
          style: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            color: AppColors.textPrimary,
          ),
        ),
        const SizedBox(height: 8),
        const Text(
          'Select languages you can teach in',
          style: TextStyle(
            fontSize: 12,
            color: AppColors.textSecondary,
          ),
        ),
        const SizedBox(height: 12),
        
        MultiSelectChip(
          options: AppStrings.availableLanguages,
          selectedOptions: _selectedLanguages,
          onSelectionChanged: (selected) {
            setState(() {
              _selectedLanguages = selected;
            });
            _updateData();
          },
        ),
      ],
    );
  }
  
  void _updateData() {
    final provider = Provider.of<TutorProvider>(context, listen: false);
    
    // Parse qualifications from comma-separated string
    final qualifications = _qualificationsController.text
        .split(',')
        .map((e) => e.trim())
        .where((e) => e.isNotEmpty)
        .toList();
    
    provider.updateRegistrationData({
      'qualifications': qualifications,
      'hourlyRate': int.tryParse(_hourlyRateController.text) ?? 0,
      'experienceYears': int.tryParse(_experienceController.text) ?? 0,
      'bio': _bioController.text,
      'languages': _selectedLanguages,
      'currentOccupation': _occupationController.text,
      'payoutPreference': _selectedPayoutPreference,
    });
  }
}
