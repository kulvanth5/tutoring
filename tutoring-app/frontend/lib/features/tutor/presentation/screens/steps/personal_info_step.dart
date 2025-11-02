import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';

import '../../../../../core/constants/app_colors.dart';
import '../../../../../core/constants/app_strings.dart';
import '../../../providers/tutor_provider.dart';
import '../../../../../../shared/widgets/custom_text_field.dart';

class PersonalInfoStep extends StatefulWidget {
  const PersonalInfoStep({super.key});

  @override
  State<PersonalInfoStep> createState() => _PersonalInfoStepState();
}

class _PersonalInfoStepState extends State<PersonalInfoStep> {
  final _formKey = GlobalKey<FormState>();
  final _firstNameController = TextEditingController();
  final _lastNameController = TextEditingController();
  final _emailController = TextEditingController();
  final _phoneController = TextEditingController();
  final _passwordController = TextEditingController();
  final _confirmPasswordController = TextEditingController();
  
  bool _obscurePassword = true;
  bool _obscureConfirmPassword = true;
  
  @override
  void initState() {
    super.initState();
    _loadExistingData();
  }
  
  void _loadExistingData() {
    final provider = Provider.of<TutorProvider>(context, listen: false);
    final data = provider.registrationData;
    
    _firstNameController.text = data['firstName'] ?? '';
    _lastNameController.text = data['lastName'] ?? '';
    _emailController.text = data['email'] ?? '';
    _phoneController.text = data['phoneNumber'] ?? '';
    _passwordController.text = data['password'] ?? '';
    _confirmPasswordController.text = data['confirmPassword'] ?? '';
  }
  
  @override
  void dispose() {
    _firstNameController.dispose();
    _lastNameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _passwordController.dispose();
    _confirmPasswordController.dispose();
    super.dispose();
  }
  
  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Welcome Message
            _buildWelcomeMessage(),
            const SizedBox(height: AppSpacing.xl),
            
            // Form Fields
            _buildFormFields(),
          ],
        ),
      ),
    );
  }
  
  Widget _buildWelcomeMessage() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Welcome to TutorHub!',
          style: TextStyle(
            fontSize: AppFontSizes.xxxl,
            fontWeight: AppFontWeights.bold,
            color: AppColors.textPrimary,
          ),
        ),
        const SizedBox(height: AppSpacing.sm),
        Text(
          AppStrings.tutorOnboardingSubtitle,
          style: const TextStyle(
            fontSize: AppFontSizes.lg,
            color: AppColors.textSecondary,
            height: 1.5,
          ),
        ),
      ],
    );
  }
  
  Widget _buildFormFields() {
    return Column(
      children: [
        // Name Fields
        Row(
          children: [
            Expanded(
              child: CustomTextField(
                controller: _firstNameController,
                label: AppStrings.firstName,
                hint: AppStrings.firstNameHint,
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return AppStrings.requiredField;
                  }
                  return null;
                },
                onChanged: (value) => _updateData('firstName', value),
              ),
            ),
            const SizedBox(width: AppSpacing.md),
            Expanded(
              child: CustomTextField(
                controller: _lastNameController,
                label: AppStrings.lastName,
                hint: AppStrings.lastNameHint,
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return AppStrings.requiredField;
                  }
                  return null;
                },
                onChanged: (value) => _updateData('lastName', value),
              ),
            ),
          ],
        ),
        const SizedBox(height: AppSpacing.lg),
        
        // Email Field
        CustomTextField(
          controller: _emailController,
          label: AppStrings.email,
          hint: AppStrings.emailHint,
          keyboardType: TextInputType.emailAddress,
          validator: (value) {
            if (value == null || value.isEmpty) {
              return AppStrings.requiredField;
            }
            if (!RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$').hasMatch(value)) {
              return AppStrings.invalidEmail;
            }
            return null;
          },
          onChanged: (value) => _updateData('email', value),
        ),
        const SizedBox(height: AppSpacing.lg),
        
        // Phone Field
        CustomTextField(
          controller: _phoneController,
          label: AppStrings.phoneNumber,
          hint: AppStrings.phoneHint,
          keyboardType: TextInputType.phone,
          inputFormatters: [
            FilteringTextInputFormatter.digitsOnly,
            LengthLimitingTextInputFormatter(10),
          ],
          validator: (value) {
            if (value == null || value.isEmpty) {
              return AppStrings.requiredField;
            }
            if (value.length != 10) {
              return AppStrings.invalidPhone;
            }
            return null;
          },
          onChanged: (value) => _updateData('phoneNumber', value),
        ),
        const SizedBox(height: AppSpacing.lg),
        
        // Password Field
        CustomTextField(
          controller: _passwordController,
          label: AppStrings.password,
          hint: AppStrings.passwordHint,
          obscureText: _obscurePassword,
          suffixIcon: IconButton(
            icon: Icon(
              _obscurePassword ? Icons.visibility : Icons.visibility_off,
              color: AppColors.textSecondary,
            ),
            onPressed: () {
              setState(() {
                _obscurePassword = !_obscurePassword;
              });
            },
          ),
          validator: (value) {
            if (value == null || value.isEmpty) {
              return AppStrings.requiredField;
            }
            if (value.length < 8) {
              return AppStrings.passwordTooShort;
            }
            return null;
          },
          onChanged: (value) => _updateData('password', value),
        ),
        const SizedBox(height: AppSpacing.lg),
        
        // Confirm Password Field
        CustomTextField(
          controller: _confirmPasswordController,
          label: AppStrings.confirmPassword,
          hint: AppStrings.confirmPasswordHint,
          obscureText: _obscureConfirmPassword,
          suffixIcon: IconButton(
            icon: Icon(
              _obscureConfirmPassword ? Icons.visibility : Icons.visibility_off,
              color: AppColors.textSecondary,
            ),
            onPressed: () {
              setState(() {
                _obscureConfirmPassword = !_obscureConfirmPassword;
              });
            },
          ),
          validator: (value) {
            if (value == null || value.isEmpty) {
              return AppStrings.requiredField;
            }
            if (value != _passwordController.text) {
              return AppStrings.passwordsDoNotMatch;
            }
            return null;
          },
          onChanged: (value) => _updateData('confirmPassword', value),
        ),
      ],
    );
  }
  
  void _updateData(String key, String value) {
    final provider = Provider.of<TutorProvider>(context, listen: false);
    provider.updateRegistrationData({key: value});
  }
}
