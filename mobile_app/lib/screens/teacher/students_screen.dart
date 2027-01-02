// MR-BODY — قائمة الطلاب + تفاصيل الطالب (حضور/درجات/تقييم)
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/theme.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../widgets/common_widgets.dart';

class StudentsScreen extends StatelessWidget {
  const StudentsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    final students = provider.students;

    return RefreshIndicator(
      onRefresh: provider.refresh,
      child: students.isEmpty
          ? const EmptyState(message: 'لا يوجد طلاب بعد', icon: Icons.people_outline)
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: students.length,
              itemBuilder: (context, i) {
                final s = students[i];
                return Card(
                  child: ListTile(
                    leading: CircleAvatar(
                      backgroundColor: AppColors.brand800.withOpacity(0.1),
                      child: Text(toArabicDigits('${i + 1}'), style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.brand800)),
                    ),
                    title: Text(s.name, style: const TextStyle(fontWeight: FontWeight.bold)),
                    subtitle: Text('${s.gradeLevel} — ${s.className}'),
                    trailing: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.star, color: AppColors.gold, size: 18),
                        Text(toArabicDigits('${s.points}'), style: const TextStyle(fontWeight: FontWeight.bold)),
                      ],
                    ),
                    onTap: () => Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => StudentDetailScreen(studentId: s.id)),
                    ),
                  ),
                );
              },
            ),
    );
  }
}

class StudentDetailScreen extends StatelessWidget {
  final String studentId;
  const StudentDetailScreen({super.key, required this.studentId});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    final student = provider.studentById(studentId);
    final summary = provider.summaryFor(studentId);
    final grades = provider.gradesFor(studentId);
    final attendance = provider.attendanceFor(studentId);
    final evaluations = provider.evaluationsFor(studentId);

    final examById = {for (final e in provider.exams) e.id: e};
    final chartValues = grades.map((g) => g.percent).toList();
    final chartLabels = grades.map((g) => examById[g.examId]?.title.split(':').first ?? 'امتحان').toList();

    return Scaffold(
      appBar: AppBar(title: Text(student?.name ?? 'الطالب')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            color: AppColors.brand800,
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(student?.name ?? '', style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: Colors.white)),
                  Text('${student?.gradeLevel ?? ''} — ${student?.className ?? ''}', style: const TextStyle(color: Colors.white70)),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      const Icon(Icons.star, color: AppColors.goldBright, size: 20),
                      const SizedBox(width: 6),
                      Text('${toArabicDigits('${summary.points}')} نقطة', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 8),
          GridView.count(
            crossAxisCount: 3,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            mainAxisSpacing: 10,
            crossAxisSpacing: 10,
            childAspectRatio: 1.1,
            children: [
              StatCard(label: 'نسبة الحضور', value: '${summary.attendanceRate.round()}٪', icon: Icons.event_available_outlined, color: AppColors.ChemBright),
              StatCard(label: 'متوسط الدرجات', value: '${summary.averageGrade.round()}٪', icon: Icons.bar_chart_outlined, color: AppColors.gold),
              StatCard(label: 'السلوك', value: summary.behaviorAvg.toStringAsFixed(1), icon: Icons.psychology_outlined, color: AppColors.amber),
            ],
          ),
          const SectionTitle('منحنى الدرجات', icon: Icons.show_chart),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: GradesBarChart(values: chartValues, labels: chartLabels),
            ),
          ),
          const SectionTitle('سجل الحضور (الأخير)', icon: Icons.event_note_outlined),
          if (attendance.isEmpty)
            const EmptyState(message: 'لا يوجد سجل حضور', icon: Icons.event_busy_outlined)
          else
            Card(
              child: Column(
                children: [
                  for (final a in attendance.take(10))
                    ListTile(
                      leading: Icon(Icons.circle, size: 12, color: attendanceStatusColor(a.status)),
                      title: Text(a.status.label, style: const TextStyle(fontWeight: FontWeight.bold)),
                      subtitle: Text(a.source == 'hossasi' ? 'مستورد من حصصي' : 'تسجيل يدوي'),
                      trailing: Text(formatDateShortAr(a.date)),
                    ),
                ],
              ),
            ),
          const SectionTitle('آخر تقييمات الحصة', icon: Icons.rate_review_outlined),
          if (evaluations.isEmpty)
            const EmptyState(message: 'لا توجد تقييمات بعد', icon: Icons.rate_review_outlined)
          else
            Card(
              child: Column(
                children: [
                  for (final e in evaluations.take(5))
                    ListTile(
                      title: Text('مشاركة ${toArabicDigits('${e.participation}')} — تركيز ${toArabicDigits('${e.focus}')} — سلوك ${toArabicDigits('${e.behavior}')}'),
                      trailing: Text(formatDateShortAr(e.date)),
                    ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}
