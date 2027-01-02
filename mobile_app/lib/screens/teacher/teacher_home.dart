// MR-BODY — لوحة المدرس الرئيسية
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/theme.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../widgets/common_widgets.dart';

class TeacherHome extends StatelessWidget {
  const TeacherHome({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    final students = provider.students;
    final pendingReview = provider.allHomework.where((h) => h.status == HomeworkStatus.submitted).length;
    final urgent = provider.announcementsFor(provider.user!.role).where((a) => a.urgent).toList();

    double avgAttendance = 0;
    if (students.isNotEmpty) {
      final rates = students.map((s) => provider.summaryFor(s.id).attendanceRate).toList();
      avgAttendance = rates.reduce((a, b) => a + b) / rates.length;
    }

    return RefreshIndicator(
      onRefresh: provider.refresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(
            'أهلاً ${provider.user!.name} 👋',
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold, color: AppColors.brand900),
          ),
          Text('نظرة سريعة على متابعة الطلاب اليوم', style: TextStyle(color: AppColors.charcoal.withOpacity(0.6))),
          const SizedBox(height: 16),
          GridView.count(
            crossAxisCount: 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            mainAxisSpacing: 12,
            crossAxisSpacing: 12,
            childAspectRatio: 1.5,
            children: [
              StatCard(label: 'عدد الطلاب', value: '${students.length}', icon: Icons.people_outline),
              StatCard(label: 'واجبات بانتظار المراجعة', value: '$pendingReview', icon: Icons.assignment_late_outlined, color: AppColors.gold),
              StatCard(label: 'متوسط الحضور', value: '${avgAttendance.round()}٪', icon: Icons.event_available_outlined, color: AppColors.ChemBright),
              StatCard(label: 'الامتحانات الأسبوعية', value: '${provider.exams.length}', icon: Icons.quiz_outlined, color: AppColors.amber),
            ],
          ),
          if (urgent.isNotEmpty) ...[
            const SectionTitle('إعلانات عاجلة', icon: Icons.priority_high),
            ...urgent.map((a) => AnnouncementCard(announcement: a)),
          ],
          const SectionTitle('لوحة الشرف — الأعلى نقاطاً', icon: Icons.emoji_events_outlined),
          if (students.isEmpty)
            const EmptyState(message: 'لا يوجد طلاب بعد', icon: Icons.people_outline)
          else
            Card(
              child: Column(
                children: [
                  for (var i = 0; i < students.length && i < 5; i++)
                    ListTile(
                      leading: CircleAvatar(
                        backgroundColor: i == 0 ? AppColors.gold : AppColors.brand800.withOpacity(0.1),
                        child: Text(
                          toArabicDigits('${i + 1}'),
                          style: TextStyle(fontWeight: FontWeight.bold, color: i == 0 ? Colors.white : AppColors.brand800),
                        ),
                      ),
                      title: Text(students[i].name, style: const TextStyle(fontWeight: FontWeight.bold)),
                      subtitle: Text(students[i].gradeLevel),
                      trailing: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(Icons.star, color: AppColors.gold, size: 18),
                          Text(toArabicDigits('${students[i].points}'), style: const TextStyle(fontWeight: FontWeight.bold)),
                        ],
                      ),
                    ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}
