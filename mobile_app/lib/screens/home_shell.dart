// MR-BODY — الهيكل الرئيسي: تنقل سفلي حسب الدور
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../core/theme.dart';
import '../models/models.dart';
import '../providers/app_provider.dart';
import 'parent/parent_home.dart';
import 'student/my_homework_screen.dart';
import 'student/student_home.dart';
import 'teacher/announcements_screen.dart';
import 'teacher/codes_screen.dart';
import 'teacher/grades_screen.dart';
import 'teacher/homework_review_screen.dart';
import 'teacher/materials_screen.dart';
import 'teacher/students_screen.dart';
import 'teacher/teacher_home.dart';

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _index = 0;

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    final user = provider.user!;
    final role = user.role;

    final List<Widget> pages;
    final List<BottomNavigationBarItem> items;

    if (role.isStaff) {
      pages = [
        const TeacherHome(),
        const StudentsScreen(),
        const HomeworkReviewScreen(),
        const GradesScreen(),
        const MoreScreen(),
      ];
      items = const [
        BottomNavigationBarItem(icon: Icon(Icons.home_outlined), label: 'الرئيسية'),
        BottomNavigationBarItem(icon: Icon(Icons.people_outline), label: 'الطلاب'),
        BottomNavigationBarItem(icon: Icon(Icons.assignment_outlined), label: 'الواجبات'),
        BottomNavigationBarItem(icon: Icon(Icons.bar_chart_outlined), label: 'الدرجات'),
        BottomNavigationBarItem(icon: Icon(Icons.menu), label: 'المزيد'),
      ];
    } else if (role == Role.student) {
      pages = [
        const StudentHome(),
        const MyHomeworkScreen(),
        const MaterialsScreen(),
        const AnnouncementsScreen(),
        const MoreScreen(),
      ];
      items = const [
        BottomNavigationBarItem(icon: Icon(Icons.home_outlined), label: 'الرئيسية'),
        BottomNavigationBarItem(icon: Icon(Icons.assignment_outlined), label: 'واجباتي'),
        BottomNavigationBarItem(icon: Icon(Icons.menu_book_outlined), label: 'الملازم'),
        BottomNavigationBarItem(icon: Icon(Icons.campaign_outlined), label: 'الإعلانات'),
        BottomNavigationBarItem(icon: Icon(Icons.menu), label: 'المزيد'),
      ];
    } else {
      pages = [
        const ParentHome(),
        const AnnouncementsScreen(),
        const MoreScreen(),
      ];
      items = const [
        BottomNavigationBarItem(icon: Icon(Icons.home_outlined), label: 'الرئيسية'),
        BottomNavigationBarItem(icon: Icon(Icons.campaign_outlined), label: 'الإعلانات'),
        BottomNavigationBarItem(icon: Icon(Icons.menu), label: 'المزيد'),
      ];
    }

    return Scaffold(
      appBar: AppBar(
        title: Text('MR-BODY — ${user.name}'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            tooltip: 'تحديث',
            onPressed: () => provider.refresh(),
          ),
        ],
      ),
      body: IndexedStack(index: _index, children: pages),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _index,
        onTap: (i) => setState(() => _index = i),
        items: items,
      ),
    );
  }
}

// شاشة "المزيد": الملازم/الإعلانات/الأكواد (للمدرس) + تسجيل الخروج
class MoreScreen extends StatelessWidget {
  const MoreScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    final role = provider.user!.role;

    void open(Widget page) {
      Navigator.of(context).push(MaterialPageRoute(builder: (_) => page));
    }

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: ListTile(
            leading: const CircleAvatar(
              backgroundColor: AppColors.brand800,
              child: Icon(Icons.person, color: Colors.white),
            ),
            title: Text(provider.user!.name, style: const TextStyle(fontWeight: FontWeight.bold)),
            subtitle: Text('${role.label}${provider.isDemo ? ' — وضع العرض' : ''}'),
          ),
        ),
        const SizedBox(height: 12),
        if (role.isStaff) ...[
          ListTile(
            leading: const Icon(Icons.menu_book_outlined, color: AppColors.brand800),
            title: const Text('مكتبة الملازم والبوسترات'),
            trailing: const Icon(Icons.chevron_left),
            onTap: () => open(const MaterialsScreen()),
          ),
          ListTile(
            leading: const Icon(Icons.campaign_outlined, color: AppColors.brand800),
            title: const Text('إدارة الإعلانات'),
            trailing: const Icon(Icons.chevron_left),
            onTap: () => open(const AnnouncementsScreen()),
          ),
          ListTile(
            leading: const Icon(Icons.key_outlined, color: AppColors.brand800),
            title: const Text('أكواد الدخول'),
            trailing: const Icon(Icons.chevron_left),
            onTap: () => open(const CodesScreen()),
          ),
        ],
        if (role == Role.student) ...[
          ListTile(
            leading: const Icon(Icons.menu_book_outlined, color: AppColors.brand800),
            title: const Text('مكتبة الملازم والبوسترات'),
            trailing: const Icon(Icons.chevron_left),
            onTap: () => open(const MaterialsScreen()),
          ),
        ],
        if (role == Role.parent) ...[
          ListTile(
            leading: const Icon(Icons.menu_book_outlined, color: AppColors.brand800),
            title: const Text('ملازم الأبناء'),
            trailing: const Icon(Icons.chevron_left),
            onTap: () => open(const MaterialsScreen()),
          ),
        ],
        const Divider(),
        ListTile(
          leading: const Icon(Icons.logout, color: AppColors.danger),
          title: const Text('تسجيل الخروج', style: TextStyle(color: AppColors.danger, fontWeight: FontWeight.bold)),
          onTap: () => provider.logout(),
        ),
        const SizedBox(height: 16),
        const Center(
          child: Text('MR-BODY © 2026 — تطبيق أندرويد (Flutter/Dart)', style: TextStyle(fontSize: 12, color: AppColors.charcoal)),
        ),
      ],
    );
  }
}
