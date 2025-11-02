import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/constants/app_strings.dart';
import '../../../../shared/services/api_service.dart';

class TutorProfileScreen extends StatefulWidget {
  final String token;
  
  const TutorProfileScreen({super.key, required this.token});

  @override
  State<TutorProfileScreen> createState() => _TutorProfileScreenState();
}

class _TutorProfileScreenState extends State<TutorProfileScreen> {
  bool _loading = true;
  final _formKey = GlobalKey<FormState>();

  String? _firstName;
  String? _lastName;
  String? _bio;
  double? _hourlyRate;
  List<String> _subjects = [];
  String _payoutPreference = 'WEEKLY';

  final TextEditingController _pwdController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _loadProfile();
  }

  Future<void> _loadProfile() async {
    final api = Provider.of<ApiService>(context, listen: false);
    final res = await api.getTutorProfile(widget.token);
    if (!mounted) return;
    if (res['success'] == true && res['data'] != null) {
      final p = res['data'] as Map<String, dynamic>;
      setState(() {
        _firstName = p['firstName'] as String?;
        _lastName = p['lastName'] as String?;
        _bio = p['bio'] as String?;
        _hourlyRate = (p['hourlyRate'] is num) ? (p['hourlyRate'] as num).toDouble() : null;
        _subjects = List<String>.from(p['subjects'] ?? []);
        _payoutPreference = (p['payoutPreference'] as String?) ?? 'WEEKLY';
        _loading = false;
      });
    } else {
      setState(() => _loading = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(res['message'] ?? 'Failed to load profile')),
      );
    }
  }

  Future<void> _saveProfile() async {
    if (!_formKey.currentState!.validate()) return;
    _formKey.currentState!.save();
    final api = Provider.of<ApiService>(context, listen: false);
    final res = await api.updateTutorProfile(widget.token, {
      if (_firstName != null) 'firstName': _firstName,
      if (_lastName != null) 'lastName': _lastName,
      'bio': _bio ?? '',
      'hourlyRate': _hourlyRate ?? 0,
      'subjects': _subjects,
    });
    if (!mounted) return;
    if (res['success'] == true) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Profile updated')),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(res['message'] ?? 'Update failed')),
      );
    }
  }

  Future<void> _updatePassword() async {
    final newHash = _pwdController.text.trim();
    if (newHash.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Enter a password hash (demo)')),
      );
      return;
    }
    final api = Provider.of<ApiService>(context, listen: false);
    final res = await api.updateTutorPassword(widget.token, newHash);
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(res['success'] == true ? 'Password updated' : (res['message'] ?? 'Update failed'))),
    );
    _pwdController.clear();
  }

  Future<void> _updatePayout() async {
    final api = Provider.of<ApiService>(context, listen: false);
    final res = await api.updatePayoutPreference(widget.token, _payoutPreference);
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(res['success'] == true ? 'Payout preference saved' : (res['message'] ?? 'Save failed'))),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: const Text(
          'Profile',
          style: TextStyle(
            color: AppColors.textPrimary,
            fontWeight: FontWeight.bold,
          ),
        ),
        actions: [
          IconButton(onPressed: _saveProfile, icon: const Icon(Icons.save)),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(children: [
                      Expanded(child: TextFormField(
                        initialValue: _firstName,
                        decoration: const InputDecoration(labelText: 'First name'),
                        onSaved: (v) => _firstName = v?.trim(),
                      )),
                      const SizedBox(width: 12),
                      Expanded(child: TextFormField(
                        initialValue: _lastName,
                        decoration: const InputDecoration(labelText: 'Last name'),
                        onSaved: (v) => _lastName = v?.trim(),
                      )),
                    ]),
                    const SizedBox(height: 12),
                    TextFormField(
                      initialValue: _bio,
                      maxLines: 4,
                      decoration: const InputDecoration(labelText: 'Bio'),
                      onSaved: (v) => _bio = v?.trim(),
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      initialValue: _hourlyRate?.toStringAsFixed(2),
                      keyboardType: TextInputType.number,
                      decoration: const InputDecoration(labelText: 'Hourly rate (₹)'),
                      onSaved: (v) => _hourlyRate = double.tryParse(v ?? ''),
                    ),
                    const SizedBox(height: 12),
                    _SubjectsSelector(
                      selected: _subjects,
                      onChanged: (list) => setState(() => _subjects = list),
                    ),
                    const SizedBox(height: 24),
                    Text('Payout preference', style: TextStyle(color: AppColors.textPrimary, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 8),
                    DropdownButtonFormField<String>(
                      value: _payoutPreference,
                      items: AppStrings.payoutPreferences.map((p) => DropdownMenuItem(value: p, child: Text(p))).toList(),
                      onChanged: (v) => setState(() => _payoutPreference = v ?? 'WEEKLY'),
                    ),
                    const SizedBox(height: 8),
                    Align(
                      alignment: Alignment.centerRight,
                      child: ElevatedButton.icon(
                        onPressed: _updatePayout,
                        icon: const Icon(Icons.check),
                        label: const Text('Save payout'),
                      ),
                    ),
                    const Divider(height: 32),
                    Text('Change password (demo)', style: TextStyle(color: AppColors.textPrimary, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 8),
                    Row(children: [
                      Expanded(child: TextField(
                        controller: _pwdController,
                        decoration: const InputDecoration(hintText: 'Enter new password hash'),
                        obscureText: true,
                      )),
                      const SizedBox(width: 8),
                      ElevatedButton(onPressed: _updatePassword, child: const Text('Update')),
                    ]),
                  ],
                ),
              ),
            ),
    );
  }
}

class _SubjectsSelector extends StatelessWidget {
  final List<String> selected;
  final ValueChanged<List<String>> onChanged;

  const _SubjectsSelector({required this.selected, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Subjects', style: TextStyle(color: AppColors.textPrimary, fontWeight: FontWeight.w600)),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final s in AppStrings.availableSubjects)
              FilterChip(
                label: Text(s),
                selected: selected.contains(s),
                onSelected: (v) {
                  final list = List<String>.from(selected);
                  if (v) {
                    if (!list.contains(s)) list.add(s);
                  } else {
                    list.remove(s);
                  }
                  onChanged(list);
                },
              ),
          ],
        ),
      ],
    );
  }
}

