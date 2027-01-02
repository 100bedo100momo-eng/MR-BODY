// MR-BODY — لوحة الطالب الرئيسية
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/theme.dart';
import '../../providers/app_provider.dart';
import '../../widgets/common_widgets.dart';

class StudentHome extends StatelessWidget {
  const StudentHome({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    final user = provider.user!;
    final summary = provider.summaryFor(user.id);
    final grades = provider.gradesFor(user.id);
    final examById = {for (final e in provider.exams) e.id: e};
    final chartValues = grades.map((g) => g.percent).toList();
    final chartLabels = grades.map((g) => examById[g.examId]?.title.split(':').first ?? 'امتحان').toList();
    final urgent = provider.announcementsFor(user.role).where((a) => a.urgent).toList();

    return RefreshIndicator(
      onRefresh: provider.refresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(
            'أهلاً ${user.name} 👋',
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold, color: AppColors.brand900),
          ),
          Text(user.gradeLevel ?? '', style: TextStyle(color: AppColors.charcoal.withOpacity(0.6))),
          const SizedBox(height: 16),
          Card(
            color: AppColors.brand800,
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Row(
                children: [
                  const Icon(Icons.star, color: AppColors.goldBright, size: 36),
                  const SizedBox(width: 12),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(toArabicDigits('${summary.points}'), style: const TextStyle(fontSize: 30, fontWeight: FontWeight.bold, color: Colors.white)),
                      const Text('نقطة — واصل التقدم!', style: TextStyle(color: Colors.white70)),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 8),
          GridView.count(
            crossAxisCount: 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            mainAxisSpacing: 12,
            crossAxisSpacing: 12,
            childAspectRatio: 1.5,
            children: [
              StatCard(label: 'نسبة الحضور', value: '${summary.attendanceRate.round()}٪', icon: Icons.event_available_outlined, color: AppColors.ChemBright),
              StatCard(label: 'متوسط الدرجات', value: '${summary.averageGrade.round()}٪', icon: Icons.bar_chart_outlined, color: AppColors.gold),
              StatCard(label: 'واجبات مراجعة', value: '${summary.reviewedHomework}', icon: Icons.check_circle_outline, color: AppColors.brand800),
              StatCard(label: 'واجبات متبقية', value: '${summary.pendingHomework}', icon: Icons.pending_actions_outlined, color: AppColors.amber),
            ],
          ),
          const SectionTitle('نسبة الحضور', icon: Icons.event_note_outlined),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('حاضر ${toArabicDigits('${summary.presentCount}')} من ${toArabicDigits('${summary.sessionsCount}')} حصة'),
                  const SizedBox(height: 8),
                  PercentBar(percent: summary.attendanceRate, color: AppColors.ChemBright),
                ],
              ),
            ),
          ),
          const SectionTitle('منحنى درجاتي', icon: Icons.show_chart),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: GradesBarChart(values: chartValues, labels: chartLabels),
            ),
          ),
          if (urgent.isNotEmpty) ...[
            const SectionTitle('إعلانات عاجلة', icon: Icons.priority_high),
            for (final a in urgent) AnnouncementCard(announcement: a),
          ],
        ],
      ),
    );
  }
}
