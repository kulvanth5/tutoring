import 'dart:async';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../shared/services/api_service.dart';
import '../../../../core/constants/app_strings.dart';

class TutorExploreScreen extends StatefulWidget {
  final String token;
  
  const TutorExploreScreen({super.key, required this.token});

  @override
  State<TutorExploreScreen> createState() => _TutorExploreScreenState();
}

class _TutorExploreScreenState extends State<TutorExploreScreen> {
  bool _isLoading = true;
  List<Map<String, dynamic>> _students = [];
  String? _subjectFilter;
  String? _classFilter;
  Timer? _debounce;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _isLoading = true);
    final api = Provider.of<ApiService>(context, listen: false);
    
    // Validate token before making API call
    if (widget.token.isEmpty) {
      print('❌ [Explore] Token is empty!');
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Authentication error: Please log in again'),
            duration: Duration(seconds: 4),
          ),
        );
      }
      return;
    }
    
    print('🔍 [Explore] Loading students...');
    print('📋 [Explore] Token: ${widget.token.substring(0, 20)}...');
    print('📋 [Explore] Token length: ${widget.token.length}');
    print('📋 [Explore] Filters - Subject: $_subjectFilter, Class: $_classFilter');
    
    // Debug: Check backend connection
    final healthCheck = await api.checkHealth();
    print('🏥 [Explore] Backend health check: ${healthCheck ? "OK" : "FAILED"}');
    
    try {
      final res = await api.getMatchingStudents(
        widget.token,
        subject: _subjectFilter,
        classNumber: _classFilter,
      );
      
      print('✅ [Explore] API Response received');
      print('📊 [Explore] Response keys: ${res.keys}');
      print('📊 [Explore] Success: ${res['success']}');
      print('📊 [Explore] Data type: ${res['data']?.runtimeType}');
      print('📊 [Explore] Data is List: ${res['data'] is List}');
      
      if (res['data'] != null) {
        print('📊 [Explore] Data length: ${res['data'] is List ? (res['data'] as List).length : 'N/A'}');
        if (res['data'] is List && (res['data'] as List).isNotEmpty) {
          print('📋 [Explore] First student: ${(res['data'] as List).first}');
        }
      }
      
      if (!mounted) return;
      
      if (res['success'] == true && res['data'] is List) {
        final studentsList = List<Map<String, dynamic>>.from(res['data']);
        print('✅ [Explore] Parsed ${studentsList.length} students');
        
        setState(() {
          _students = studentsList;
          _isLoading = false;
        });
      } else {
        print('❌ [Explore] Invalid response format');
        print('   Success: ${res['success']}');
        print('   Data type: ${res['data']?.runtimeType}');
        print('   Message: ${res['message']}');
        print('   Error: ${res['error']}');
        print('   Status Code: ${res['statusCode']}');
        
        setState(() => _isLoading = false);
        
        String errorMessage = res['message'] ?? 'Failed to load matches';
        if (res['error'] != null) {
          errorMessage += '\n${res['error']}';
        }
        
        if (!mounted) return;
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(errorMessage),
            duration: const Duration(seconds: 5),
            backgroundColor: AppColors.error,
          ),
        );
      }
    } catch (e, stackTrace) {
      print('❌ [Explore] Exception occurred: $e');
      print('Stack trace: $stackTrace');
      if (!mounted) return;
      setState(() => _isLoading = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Error loading students: $e'),
          duration: const Duration(seconds: 5),
          backgroundColor: AppColors.error,
        ),
      );
    }
  }

  void _scheduleAutoApply() {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 250), _load);
  }

  Future<void> _like(String studentId) async {
    final api = Provider.of<ApiService>(context, listen: false);
    final res = await api.likeStudent(widget.token, studentId);
    if (mounted && res['success'] == true) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Like sent')),
      );
    }
  }

  Future<void> _ping(String studentId) async {
    final api = Provider.of<ApiService>(context, listen: false);
    final res = await api.pingStudent(widget.token, studentId);
    if (mounted && res['success'] == true) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Ping sent')),
      );
    }
  }

  @override
  void dispose() {
    _debounce?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: const Text(
          'Explore Students',
          style: TextStyle(
            color: AppColors.textPrimary,
            fontWeight: FontWeight.bold,
          ),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _load,
          )
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Column(
              children: [
                _buildFilters(),
                Expanded(
                  child: _students.isEmpty ? _buildEmpty() : _buildList(),
                ),
              ],
            ),
    );
  }

  Widget _buildFilters() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(color: AppColors.surface, boxShadow: [
        BoxShadow(color: Colors.black.withValues(alpha: 0.04), blurRadius: 8, offset: const Offset(0, 2))
      ]),
      child: Row(
        children: [
          Expanded(child: _buildCompactDropdown<String>(
            value: _subjectFilter,
            hint: 'Subject',
            items: [
              const DropdownMenuItem<String>(value: null, child: Text('Any')),
              ...AppStrings.availableSubjects.map((s) => DropdownMenuItem<String>(value: s, child: Text(s)))
            ],
            onChanged: (v) {
              setState(() => _subjectFilter = v);
              _scheduleAutoApply();
            },
          )),
          const SizedBox(width: 8),
          Expanded(child: _buildCompactDropdown<String>(
            value: _classFilter,
            hint: 'Class',
            items: [
              const DropdownMenuItem<String>(value: null, child: Text('Any')),
              ...AppStrings.availableClasses
                  .map((c) => DropdownMenuItem<String>(value: c.toString(), child: Text('Class $c')))
            ],
            onChanged: (v) {
              setState(() => _classFilter = v);
              _scheduleAutoApply();
            },
          )),
          const SizedBox(width: 8),
          // Tick icon for explicit apply
          SizedBox(
            height: 40,
            width: 44,
            child: ElevatedButton(
              onPressed: _load,
              style: ElevatedButton.styleFrom(
                padding: EdgeInsets.zero,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                backgroundColor: AppColors.primary,
              ),
              child: const Icon(Icons.check, color: Colors.white),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCompactDropdown<T>({
    required T? value,
    required String hint,
    required List<DropdownMenuItem<T>> items,
    required void Function(T?) onChanged,
  }) {
    return Container(
      height: 44,
      padding: const EdgeInsets.symmetric(horizontal: 8),
      decoration: BoxDecoration(
        color: AppColors.background,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: AppColors.textSecondary.withValues(alpha: 0.2)),
      ),
      child: DropdownButtonHideUnderline(
        child: DropdownButton<T>(
          isExpanded: true,
          value: value,
          hint: Text(hint, style: TextStyle(color: AppColors.textSecondary)),
          items: items,
          onChanged: onChanged,
          icon: const Icon(Icons.keyboard_arrow_down_rounded),
        ),
      ),
    );
  }

  Widget _buildEmpty() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.explore, size: 64, color: AppColors.textSecondary),
          const SizedBox(height: 16),
          Text(
            'No matching students right now',
            style: TextStyle(color: AppColors.textSecondary),
          ),
        ],
      ),
    );
  }

  Widget _buildList() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _students.length,
      itemBuilder: (context, index) {
        final s = _students[index];
        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          child: ListTile(
            contentPadding: const EdgeInsets.all(16),
            title: Text(
              s['name'] ?? 'Student',
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
            subtitle: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const SizedBox(height: 8),
                if (s['gradeLevel'] != null) Text('Class: ${s['gradeLevel']}'),
                if (s['subjectsNeeded'] != null)
                  Text('Subjects: ${(s['subjectsNeeded'] as List).join(', ')}'),
                if (s['score'] != null) Text('Match Score: ${s['score']}'),
              ],
            ),
            trailing: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                IconButton(
                  icon: const Icon(Icons.favorite_border),
                  onPressed: () => _like(s['id'] as String),
                ),
                IconButton(
                  icon: const Icon(Icons.send_outlined),
                  onPressed: () => _ping(s['id'] as String),
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}

