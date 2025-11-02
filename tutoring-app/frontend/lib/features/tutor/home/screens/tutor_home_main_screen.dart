import 'package:flutter/material.dart';
import '../../../../core/constants/app_colors.dart';
import 'tutor_home_screen.dart';
import '../../presentation/screens/tutor_explore_screen.dart';
import '../../presentation/screens/tutor_messages_screen.dart';
import '../../presentation/screens/tutor_notifications_screen.dart';
import '../../presentation/screens/tutor_profile_screen.dart';

class TutorHomeMainScreen extends StatefulWidget {
  final String token;
  
  const TutorHomeMainScreen({super.key, required this.token});

  @override
  State<TutorHomeMainScreen> createState() => _TutorHomeMainScreenState();
}

class _TutorHomeMainScreenState extends State<TutorHomeMainScreen> {
  int _currentIndex = 0;

  final List<Widget> _screens = [];

  @override
  void initState() {
    super.initState();
    _screens.addAll([
      TutorHomeScreen(token: widget.token),
      TutorExploreScreen(token: widget.token),
      TutorMessagesScreen(token: widget.token),
      TutorNotificationsScreen(token: widget.token),
      TutorProfileScreen(token: widget.token),
    ]);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: _screens[_currentIndex],
      bottomNavigationBar: Container(
        decoration: BoxDecoration(
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.1),
              blurRadius: 10,
              offset: const Offset(0, -5),
            ),
          ],
        ),
        child: BottomNavigationBar(
          currentIndex: _currentIndex,
          onTap: (index) {
            setState(() {
              _currentIndex = index;
            });
          },
          type: BottomNavigationBarType.fixed,
          selectedItemColor: AppColors.primary,
          unselectedItemColor: AppColors.textSecondary,
          selectedLabelStyle: const TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w600,
          ),
          unselectedLabelStyle: const TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w400,
          ),
          backgroundColor: AppColors.surface,
          elevation: 0,
          items: const [
            BottomNavigationBarItem(
              icon: Icon(Icons.home_outlined),
              activeIcon: Icon(Icons.home),
              label: 'Home',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.explore_outlined),
              activeIcon: Icon(Icons.explore),
              label: 'Explore',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.message_outlined),
              activeIcon: Icon(Icons.message),
              label: 'Messages',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.notifications_outlined),
              activeIcon: Icon(Icons.notifications),
              label: 'Notifications',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.settings_outlined),
              activeIcon: Icon(Icons.settings),
              label: 'Profile',
            ),
          ],
        ),
      ),
    );
  }
}

