import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../../core/constants/app_colors.dart';
import '../data/models/class_model.dart';
import '../data/models/payment_model.dart';
import '../data/models/analytics_model.dart';
import '../domain/repository/tutor_home_repository.dart';
import '../../providers/tutor_provider.dart';
import '../../presentation/screens/tutor_explore_screen.dart';
import '../../presentation/screens/tutor_messages_screen.dart';
import '../../presentation/screens/tutor_notifications_screen.dart';
import '../../presentation/screens/tutor_profile_screen.dart';

class TutorHomeScreen extends StatefulWidget {
  final String token;
  
  const TutorHomeScreen({super.key, required this.token});

  @override
  State<TutorHomeScreen> createState() => _TutorHomeScreenState();
}

class _TutorHomeScreenState extends State<TutorHomeScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final TutorHomeRepository _repository = TutorHomeRepository();
  
  // Data
  List<ClassModel> _upcomingClasses = [];
  List<ClassModel> _completedClasses = [];
  List<PaymentModel> _payments = [];
  List<Map<String, dynamic>> _assessments = [];
  AnalyticsModel? _analytics;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
    _loadData();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    setState(() => _isLoading = true);
    
    try {
      print('=== Loading tutor home data ===');
      final results = await Future.wait([
        _repository.getUpcomingClasses(widget.token),
        _repository.getCompletedClasses(widget.token),
        _repository.getPayments(widget.token),
        _repository.getAnalytics(widget.token),
        _repository.getAssessmentHistory(widget.token),
      ]);

      print('=== Data loaded ===');
      print('Upcoming classes: ${(results[0] as List).length}');
      print('Completed classes: ${(results[1] as List).length}');
      print('Payments: ${(results[2] as List).length}');
      print('Analytics: ${results[3] != null ? "loaded" : "null"}');
      print('Assessments: ${(results[4] as List).length}');

      setState(() {
        _upcomingClasses = List<ClassModel>.from(results[0] as List);
        _completedClasses = List<ClassModel>.from(results[1] as List);
        _payments = List<PaymentModel>.from(results[2] as List);
        _analytics = results[3] as AnalyticsModel?;
        _assessments = List<Map<String, dynamic>>.from(results[4] as List);
        _isLoading = false;
      });
    } catch (e, stackTrace) {
      print('=== ERROR loading data ===');
      print('Error: $e');
      print('Stack: $stackTrace');
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error loading data: $e')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: const Text(
          'Tutor Dashboard',
          style: TextStyle(
            color: AppColors.textPrimary,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Column(
              children: [
                // Analytics Summary
                if (_analytics != null)
                  _buildAnalyticsSummary(_analytics!),
                
                // Tabs
                TabBar(
                  controller: _tabController,
                  labelColor: AppColors.primary,
                  unselectedLabelColor: AppColors.textSecondary,
                  indicatorColor: AppColors.primary,
                  tabs: const [
                    Tab(text: 'Classes'),
                    Tab(text: 'Payments'),
                    Tab(text: 'Analytics'),
                    Tab(text: 'Assessments'),
                  ],
                ),
                
                // Tab Content
                Expanded(
                  child: TabBarView(
                    controller: _tabController,
                    children: [
                      _buildClassesTab(),
                      _buildPaymentsTab(),
                      _buildAnalyticsTab(),
                      _buildAssessmentsTab(),
                    ],
                  ),
                ),
              ],
            ),
    );
  }

  Widget _buildAnalyticsSummary(AnalyticsModel analytics) {
    return Container(
      margin: const EdgeInsets.all(16),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [AppColors.primary, AppColors.primary.withValues(alpha: 0.8)],
        ),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Your Performance',
            style: TextStyle(
              color: Colors.white,
              fontSize: 20,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: _buildStatCard(
                  'Classes',
                  '${analytics.totalClasses}',
                  Icons.class_outlined,
                  Colors.white,
                  Colors.white70,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: _buildStatCard(
                  'Earnings',
                  analytics.formattedEarnings,
                  Icons.account_balance_wallet_outlined,
                  Colors.white,
                  Colors.white70,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: _buildStatCard(
                  'Rating',
                  '${analytics.averageRating.toStringAsFixed(1)}',
                  Icons.star_outlined,
                  Colors.white,
                  Colors.white70,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: _buildStatCard(
                  'Completion',
                  '${analytics.completionRate.toStringAsFixed(0)}%',
                  Icons.check_circle_outlined,
                  Colors.white,
                  Colors.white70,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildStatCard(String title, String value, IconData icon, Color textColor, Color subtitleColor) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        children: [
          Icon(icon, color: textColor, size: 28),
          const SizedBox(height: 8),
          Text(
            value,
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: textColor,
            ),
          ),
          Text(
            title,
            style: TextStyle(
              fontSize: 12,
              color: subtitleColor,
            ),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }

  Widget _buildClassesTab() {
    return DefaultTabController(
      length: 2,
      child: Column(
        children: [
          const TabBar(
            labelColor: AppColors.primary,
            tabs: [
              Tab(text: 'Upcoming'),
              Tab(text: 'Completed'),
            ],
          ),
          Expanded(
            child: TabBarView(
              children: [
                _buildUpcomingClasses(),
                _buildCompletedClasses(),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildUpcomingClasses() {
    if (_upcomingClasses.isEmpty) {
      return Center(
        child: SingleChildScrollView(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.calendar_today_outlined, size: 64, color: AppColors.textSecondary),
              const SizedBox(height: 16),
              Text(
                'No upcoming classes',
                style: TextStyle(color: AppColors.textSecondary),
              ),
            ],
          ),
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _upcomingClasses.length,
      itemBuilder: (context, index) {
        final classItem = _upcomingClasses[index];
        return _buildClassCard(classItem);
      },
    );
  }

  Widget _buildCompletedClasses() {
    if (_completedClasses.isEmpty) {
      return Center(
        child: SingleChildScrollView(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.history, size: 64, color: AppColors.textSecondary),
              const SizedBox(height: 16),
              Text(
                'No completed classes',
                style: TextStyle(color: AppColors.textSecondary),
              ),
            ],
          ),
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _completedClasses.length,
      itemBuilder: (context, index) {
        final classItem = _completedClasses[index];
        return _buildClassCard(classItem);
      },
    );
  }

  Widget _buildClassCard(ClassModel classItem) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: ListTile(
        contentPadding: const EdgeInsets.all(16),
        title: Text(
          classItem.subject,
          style: const TextStyle(fontWeight: FontWeight.bold),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: 8),
            Text('Student: ${classItem.studentName}'),
            Text('${_formatDateTime(classItem.scheduledAt)} - ${classItem.durationString}'),
            Text('Status: ${classItem.status}'),
          ],
        ),
        trailing: Icon(
          classItem.isUpcoming ? Icons.upcoming : Icons.check_circle,
          color: classItem.isUpcoming ? AppColors.primary : AppColors.success,
        ),
      ),
    );
  }

  String _formatDateTime(DateTime dateTime) {
    return '${dateTime.day}/${dateTime.month}/${dateTime.year} ${dateTime.hour}:${dateTime.minute.toString().padLeft(2, '0')}';
  }

  Widget _buildPaymentsTab() {
    if (_payments.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.payments_outlined, size: 64, color: AppColors.textSecondary),
            const SizedBox(height: 16),
            Text(
              'No payments yet',
              style: TextStyle(color: AppColors.textSecondary),
            ),
          ],
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _payments.length,
      itemBuilder: (context, index) {
        final payment = _payments[index];
        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          child: ListTile(
            contentPadding: const EdgeInsets.all(16),
            title: Text(
              payment.studentName,
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
            subtitle: Text(payment.status),
            trailing: Text(
              payment.formattedAmount,
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
                color: AppColors.primary,
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildAnalyticsTab() {
    if (_analytics == null) {
      return Center(
        child: Text(
          'No analytics data available',
          style: TextStyle(color: AppColors.textSecondary),
        ),
      );
    }

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Subject Breakdown',
            style: Theme.of(context).textTheme.titleLarge,
          ),
          const SizedBox(height: 16),
          ..._analytics!.subjectBreakdown.map((subject) => Card(
                margin: const EdgeInsets.only(bottom: 12),
                child: ListTile(
                  title: Text(subject.subject, style: const TextStyle(fontWeight: FontWeight.bold)),
                  subtitle: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Classes: ${subject.classCount}'),
                      Text('Students: ${subject.studentCount}'),
                      Text('Earnings: ${subject.formattedEarnings}'),
                    ],
                  ),
                ),
              )),
        ],
      ),
    );
  }

  Widget _buildAssessmentsTab() {
    if (_assessments.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.assessment, size: 64, color: AppColors.textSecondary),
            const SizedBox(height: 16),
            Text(
              'No assessment history yet',
              style: TextStyle(color: AppColors.textSecondary),
            ),
          ],
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _assessments.length,
      itemBuilder: (context, index) {
        final assessment = _assessments[index];
        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          child: ListTile(
            contentPadding: const EdgeInsets.all(16),
            title: Text(
              'Assessment ${index + 1}',
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
            subtitle: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const SizedBox(height: 8),
                if (assessment['score'] != null)
                  Text('Score: ${assessment['score']}/${assessment['totalQuestions'] ?? 'N/A'}'),
                if (assessment['status'] != null)
                  Text('Status: ${assessment['status']}'),
                if (assessment['completedAt'] != null)
                  Text('Completed: ${_formatDateTime(DateTime.parse(assessment['completedAt']))}'),
              ],
            ),
            trailing: assessment['score'] != null && assessment['totalQuestions'] != null
                ? Text(
                    '${((assessment['score'] as num) / (assessment['totalQuestions'] as num) * 100).toStringAsFixed(0)}%',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: AppColors.primary,
                    ),
                  )
                : null,
          ),
        );
      },
    );
  }
}


