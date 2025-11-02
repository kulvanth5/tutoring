import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'dart:async';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/constants/app_strings.dart';
import '../../providers/tutor_provider.dart';
import '../../../../shared/services/api_service.dart';
import 'assessment_result_screen.dart';

class AssessmentTestScreen extends StatefulWidget {
  const AssessmentTestScreen({super.key});

  @override
  State<AssessmentTestScreen> createState() => _AssessmentTestScreenState();
}

class _AssessmentTestScreenState extends State<AssessmentTestScreen> {
  List<Map<String, dynamic>> questions = [];
  int currentQuestionIndex = 0;
  Map<int, String> answers = {};
  Timer? timer;
  int timeRemaining = 900; // 15 minutes in seconds
  bool isLoading = true;
  String? error;
  bool isSubmitting = false;
  String? assessmentSessionId;
  Map<int, int> questionStartTimes = {}; // Track when each question was started

  @override
  void initState() {
    super.initState();
    _loadQuestions();
    _startTimer();
  }

  @override
  void dispose() {
    timer?.cancel();
    super.dispose();
  }

  void _startTimer() {
    timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (timeRemaining > 0) {
        setState(() {
          timeRemaining--;
        });
      } else {
        _submitAssessment();
      }
    });
  }

  Future<void> _loadQuestions() async {
    try {
      final tutorProvider = Provider.of<TutorProvider>(context, listen: false);
      final tutorData = tutorProvider.tutorData;
      final authToken = tutorProvider.authToken;
      
      final subjects = tutorData['subjects'] as List<String>? ?? [];
      final classes = tutorData['classes'] as List<int>? ?? [];
      
      if (subjects.isEmpty || classes.isEmpty) {
        setState(() {
          error = 'No subjects or classes selected';
          isLoading = false;
        });
        return;
      }

      if (authToken == null) {
        setState(() {
          error = 'Authentication required';
          isLoading = false;
        });
        return;
      }

      print('Auth token available: ${authToken.substring(0, 20)}...');
      print('Tutor data: $tutorData');

      // Start assessment session
      final apiService = ApiService();
      final sessionResponse = await apiService.startAssessment(
        authToken,
        classes,
        subjects,
        totalQuestions: 15,
      );

      if (sessionResponse['success'] == true) {
        assessmentSessionId = sessionResponse['data']['id'];
        
        // Get questions
        final response = await apiService.get(
          '/questions/random',
          queryParams: {
            'subjects': subjects.join(','),
            'classNumbers': classes.join(','),
            'count': '2', // Further reduced to 2 for testing
          },
          token: authToken,
        );

        print('Questions API response: $response');
        print('Response success: ${response['success']}');
        print('Response data: ${response['data']}');
        
        if (response['success'] == true) {
          final questionsData = response['data']['questions'];
          print('Questions data: $questionsData');
          print('Questions count: ${questionsData.length}');
          
          setState(() {
            questions = List<Map<String, dynamic>>.from(questionsData);
            isLoading = false;
          });
          
          print('Questions loaded successfully: ${questions.length}');
          
          // Record start time for first question
          questionStartTimes[0] = DateTime.now().millisecondsSinceEpoch;
        } else {
          print('Questions API failed: ${response['message']}');
          setState(() {
            error = response['message'] ?? 'Failed to load questions';
            isLoading = false;
          });
        }
      } else {
        setState(() {
          error = sessionResponse['message'] ?? 'Failed to start assessment';
          isLoading = false;
        });
      }
    } catch (e) {
      print('Error loading questions: $e');
      print('Error type: ${e.runtimeType}');
      setState(() {
        error = 'Failed to load questions: $e';
        isLoading = false;
      });
    }
  }

  void _selectAnswer(String answer) async {
    setState(() {
      answers[currentQuestionIndex] = answer;
    });
    
    // Submit answer immediately
    await _submitAnswer(answer);
  }

  Future<void> _submitAnswer(String selectedAnswer) async {
    if (assessmentSessionId == null) return;
    
    try {
      final tutorProvider = Provider.of<TutorProvider>(context, listen: false);
      final authToken = tutorProvider.authToken;
      
      if (authToken == null) return;
      
      final currentQuestion = questions[currentQuestionIndex];
      final questionId = currentQuestion['id'];
      
      // Calculate time spent on this question
      final startTime = questionStartTimes[currentQuestionIndex] ?? DateTime.now().millisecondsSinceEpoch;
      final timeSpent = (DateTime.now().millisecondsSinceEpoch - startTime) ~/ 1000;
      
      final apiService = ApiService();
      await apiService.submitAnswer(
        authToken,
        questionId,
        selectedAnswer,
        timeSpent,
      );
    } catch (e) {
      print('Error submitting answer: $e');
      // Don't show error to user for individual answer submissions
    }
  }

  void _nextQuestion() {
    if (currentQuestionIndex < questions.length - 1) {
      // Record start time for next question
      questionStartTimes[currentQuestionIndex + 1] = DateTime.now().millisecondsSinceEpoch;
      
      setState(() {
        currentQuestionIndex++;
      });
    }
  }

  void _previousQuestion() {
    if (currentQuestionIndex > 0) {
      // Record start time for previous question
      questionStartTimes[currentQuestionIndex - 1] = DateTime.now().millisecondsSinceEpoch;
      
      setState(() {
        currentQuestionIndex--;
      });
    }
  }

  Future<void> _submitAssessment() async {
    if (isSubmitting) return;
    
    setState(() {
      isSubmitting = true;
    });

    try {
      final tutorProvider = Provider.of<TutorProvider>(context, listen: false);
      final authToken = tutorProvider.authToken;
      
      if (authToken == null || assessmentSessionId == null) {
        throw Exception('Authentication or session not available');
      }

      // Collect all answers for submission
      final List<Map<String, dynamic>> answersToSubmit = [];
      for (int i = 0; i < questions.length; i++) {
        final question = questions[i];
        final selectedAnswer = answers[i];
        final questionStartTime = questionStartTimes[i] ?? DateTime.now().millisecondsSinceEpoch;
        final timeSpent = (DateTime.now().millisecondsSinceEpoch - questionStartTime) ~/ 1000;
        
        answersToSubmit.add({
          'questionId': question['id'],
          'selectedAnswer': selectedAnswer,
          'timeSpent': timeSpent,
          'isCorrect': selectedAnswer?.toLowerCase() == question['correctAnswer']?.toString().toLowerCase(),
        });
      }

      print('Submitting assessment with ${answersToSubmit.length} answers');
      print('Answers: $answersToSubmit');

      // Complete assessment session with answers
      final apiService = ApiService();
      final result = await apiService.completeAssessmentWithAnswers(
        authToken, 
        assessmentSessionId!, 
        answersToSubmit
      );
      
      if (result['success'] == true) {
        final sessionData = result['data'];
        // Handle score conversion safely - it might be a string or number
        double score = 0.0;
        if (sessionData['score'] != null) {
          if (sessionData['score'] is num) {
            score = sessionData['score'].toDouble();
          } else if (sessionData['score'] is String) {
            score = double.tryParse(sessionData['score']) ?? 0.0;
          }
        }
        final correctAnswers = sessionData['correctAnswers'] ?? 0;
        final totalQuestions = sessionData['totalQuestions'] ?? questions.length;
        final timeSpent = 900 - timeRemaining;

        // Navigate to result screen
        if (mounted) {
          Navigator.pushReplacement(
            context,
            MaterialPageRoute(
              builder: (context) => AssessmentResultScreen(
                score: score,
                totalQuestions: totalQuestions,
                correctAnswers: correctAnswers,
                timeSpent: timeSpent,
                token: authToken,
              ),
            ),
          );
        }
      } else {
        throw Exception(result['message'] ?? 'Failed to complete assessment');
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error submitting assessment: $e'),
            backgroundColor: AppColors.error,
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() {
          isSubmitting = false;
        });
      }
    }
  }

  String _formatTime(int seconds) {
    final minutes = seconds ~/ 60;
    final remainingSeconds = seconds % 60;
    return '${minutes.toString().padLeft(2, '0')}:${remainingSeconds.toString().padLeft(2, '0')}';
  }

  @override
  Widget build(BuildContext context) {
    if (isLoading) {
      return Scaffold(
        backgroundColor: AppColors.background,
        body: const Center(
          child: CircularProgressIndicator(
            color: AppColors.primary,
          ),
        ),
      );
    }

    if (error != null) {
      return Scaffold(
        backgroundColor: AppColors.background,
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                Icons.error_outline,
                size: 64,
                color: AppColors.error,
              ),
              const SizedBox(height: 16),
              Text(
                'Error',
                style: TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                  color: AppColors.textPrimary,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                error!,
                style: TextStyle(
                  fontSize: 16,
                  color: AppColors.textSecondary,
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: () {
                  setState(() {
                    isLoading = true;
                    error = null;
                  });
                  _loadQuestions();
                },
                child: const Text('Retry'),
              ),
            ],
          ),
        ),
      );
    }

    if (questions.isEmpty) {
      return Scaffold(
        backgroundColor: AppColors.background,
        body: const Center(
          child: Text(
            'No questions available',
            style: TextStyle(
              fontSize: 18,
              color: AppColors.textSecondary,
            ),
          ),
        ),
      );
    }

    final currentQuestion = questions[currentQuestionIndex];
    final selectedAnswer = answers[currentQuestionIndex];

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.close, color: AppColors.textPrimary),
          onPressed: () {
            showDialog(
              context: context,
              builder: (context) => AlertDialog(
                title: const Text('Exit Assessment'),
                content: const Text('Are you sure you want to exit? Your progress will be lost.'),
                actions: [
                  TextButton(
                    onPressed: () => Navigator.pop(context),
                    child: const Text('Cancel'),
                  ),
                  TextButton(
                    onPressed: () {
                      Navigator.pop(context);
                      Navigator.pop(context);
                    },
                    child: const Text('Exit'),
                  ),
                ],
              ),
            );
          },
        ),
        title: Text(
          'Assessment',
          style: TextStyle(
            color: AppColors.textPrimary,
            fontWeight: FontWeight.bold,
          ),
        ),
        actions: [
          Container(
            margin: const EdgeInsets.only(right: 16),
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            decoration: BoxDecoration(
              color: timeRemaining < 300 ? AppColors.error : AppColors.primary,
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              _formatTime(timeRemaining),
              style: const TextStyle(
                color: Colors.white,
                fontWeight: FontWeight.bold,
                fontSize: 16,
              ),
            ),
          ),
        ],
      ),
      body: Padding(
        padding: EdgeInsets.symmetric(
          horizontal: MediaQuery.of(context).size.width > 768 ? 32.0 : 24.0,
          vertical: MediaQuery.of(context).size.width > 768 ? 16.0 : 8.0,
        ),
        child: Column(
          children: [
            // Progress indicator
            Row(
              children: [
                Text(
                  'Question ${currentQuestionIndex + 1} of ${questions.length}',
                  style: TextStyle(
                    fontSize: MediaQuery.of(context).size.width > 768 ? 18 : 16,
                    color: AppColors.textSecondary,
                  ),
                ),
                const Spacer(),
                Text(
                  '${((currentQuestionIndex + 1) / questions.length * 100).round()}%',
                  style: TextStyle(
                    fontSize: MediaQuery.of(context).size.width > 768 ? 18 : 16,
                    color: AppColors.textSecondary,
                  ),
                ),
              ],
            ),
            SizedBox(height: MediaQuery.of(context).size.width > 768 ? 12 : 8),
            LinearProgressIndicator(
              value: (currentQuestionIndex + 1) / questions.length,
              backgroundColor: AppColors.border,
              valueColor: const AlwaysStoppedAnimation<Color>(AppColors.primary),
            ),
            
            SizedBox(height: MediaQuery.of(context).size.width > 768 ? 40 : 32),
            
            // Question
            Expanded(
              child: SingleChildScrollView(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Subject and Class info
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      decoration: BoxDecoration(
                        color: AppColors.primary.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Text(
                        '${currentQuestion['subject']} - Class ${currentQuestion['classNumber']}',
                        style: const TextStyle(
                          color: AppColors.primary,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ),
                    
                    const SizedBox(height: 16),
                    
                    // Question text
                    Text(
                      currentQuestion['questionText'],
                      style: TextStyle(
                        fontSize: MediaQuery.of(context).size.width > 768 ? 20 : 18,
                        fontWeight: FontWeight.w500,
                        color: AppColors.textPrimary,
                        height: 1.4,
                      ),
                    ),
                    
                    SizedBox(height: MediaQuery.of(context).size.width > 768 ? 32 : 24),
                    
                    // Options
                    ...List.generate(4, (index) {
                      final optionKey = String.fromCharCode(65 + index); // A, B, C, D
                      final optionText = currentQuestion['options'][optionKey];
                      final isSelected = selectedAnswer == optionKey;
                      
                      return Container(
                        margin: EdgeInsets.only(bottom: MediaQuery.of(context).size.width > 768 ? 16 : 12),
                        child: InkWell(
                          onTap: () => _selectAnswer(optionKey),
                          borderRadius: BorderRadius.circular(12),
                          child: Container(
                            padding: EdgeInsets.all(MediaQuery.of(context).size.width > 768 ? 20 : 16),
                            decoration: BoxDecoration(
                              color: isSelected ? AppColors.primary.withOpacity(0.1) : AppColors.surface,
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(
                                color: isSelected ? AppColors.primary : AppColors.border,
                                width: isSelected ? 2 : 1,
                              ),
                            ),
                            child: Row(
                              children: [
                                Container(
                                  width: 24,
                                  height: 24,
                                  decoration: BoxDecoration(
                                    color: isSelected ? AppColors.primary : Colors.transparent,
                                    shape: BoxShape.circle,
                                    border: Border.all(
                                      color: isSelected ? AppColors.primary : AppColors.border,
                                      width: 2,
                                    ),
                                  ),
                                  child: Center(
                                    child: Text(
                                      optionKey,
                                      style: TextStyle(
                                        color: isSelected ? Colors.white : AppColors.textSecondary,
                                        fontWeight: FontWeight.bold,
                                        fontSize: 12,
                                      ),
                                    ),
                                  ),
                                ),
                                SizedBox(width: MediaQuery.of(context).size.width > 768 ? 16 : 12),
                                Expanded(
                                  child: Text(
                                    optionText,
                                    style: TextStyle(
                                      fontSize: MediaQuery.of(context).size.width > 768 ? 18 : 16,
                                      color: isSelected ? AppColors.primary : AppColors.textPrimary,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      );
                    }),
                  ],
                ),
              ),
            ),
            
            SizedBox(height: MediaQuery.of(context).size.width > 768 ? 32 : 24),
            
            // Navigation buttons
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: currentQuestionIndex > 0 ? _previousQuestion : null,
                    style: OutlinedButton.styleFrom(
                      padding: EdgeInsets.symmetric(
                        vertical: MediaQuery.of(context).size.width > 768 ? 20 : 16,
                      ),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    child: Text(
                      'Previous',
                      style: TextStyle(
                        fontSize: MediaQuery.of(context).size.width > 768 ? 18 : 16,
                      ),
                    ),
                  ),
                ),
                SizedBox(width: MediaQuery.of(context).size.width > 768 ? 20 : 16),
                Expanded(
                  child: ElevatedButton(
                    onPressed: isSubmitting ? null : () {
                      if (currentQuestionIndex < questions.length - 1) {
                        _nextQuestion();
                      } else {
                        _submitAssessment();
                      }
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.primary,
                      foregroundColor: Colors.white,
                      padding: EdgeInsets.symmetric(
                        vertical: MediaQuery.of(context).size.width > 768 ? 20 : 16,
                      ),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    child: isSubmitting
                        ? SizedBox(
                            width: MediaQuery.of(context).size.width > 768 ? 24 : 20,
                            height: MediaQuery.of(context).size.width > 768 ? 24 : 20,
                            child: const CircularProgressIndicator(
                              strokeWidth: 2,
                              valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                            ),
                          )
                        : Text(
                            currentQuestionIndex < questions.length - 1 ? 'Next' : 'Submit',
                            style: TextStyle(
                              fontWeight: FontWeight.w600,
                              fontSize: MediaQuery.of(context).size.width > 768 ? 18 : 16,
                            ),
                          ),
                  ),
                ),
              ],
            ),
            
            SizedBox(height: MediaQuery.of(context).size.width > 768 ? 20 : 16),
            
            // Question navigation dots
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: List.generate(questions.length, (index) {
                  final isAnswered = answers.containsKey(index);
                  final isCurrent = index == currentQuestionIndex;
                  
                  return Container(
                    margin: const EdgeInsets.only(right: 8),
                    child: InkWell(
                      onTap: () {
                        // Record start time for the selected question
                        questionStartTimes[index] = DateTime.now().millisecondsSinceEpoch;
                        
                        setState(() {
                          currentQuestionIndex = index;
                        });
                      },
                      child: Container(
                        width: 12,
                        height: 12,
                        decoration: BoxDecoration(
                          color: isCurrent
                              ? AppColors.primary
                              : isAnswered
                                  ? AppColors.success
                                  : AppColors.border,
                          shape: BoxShape.circle,
                        ),
                      ),
                    ),
                  );
                }),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

