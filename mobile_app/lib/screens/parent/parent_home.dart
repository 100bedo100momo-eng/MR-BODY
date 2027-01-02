// MR-BODY — بوابة ولي الأمر: متابعة الأبناء + ملخص واتساب فوري
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../core/theme.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../widgets/common_widgets.dart';

class ParentHome extends StatelessWidget {
  const ParentHome({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    final parent = provider.parentById(provider.user!.id);
    final children = <Student>[];
    if (parent != null) {
      for (final id in parent.studentIds) {
        final s = provider.studentById(id);
        if (s != null) children.add(s);
      }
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
          Text('متابعة أبنائك في الحضور والدرجات والواجبات', style: TextStyle(color: AppColors.charcoal.withOpacity(0.6))),
          const SizedBox(height: 16),
          if (parent == null || children.isEmpty)
            const EmptyState(message: 'لا يوجد أبناء مرتبطون بحسابك — تواصل مع مستر بودي', icon: Icons.family_restroom_outlined)
          else
            for (final child in children) _ChildCard(studentId: child.id, parent: parent),
        ],
      ),
    );
  }
}

class _ChildCard extends StatelessWidget {
  final String studentId;
  final Parent parent;
  const _ChildCard({required this.studentId, required this.parent});

  Future<void> _sendWhatsApp(BuildContext context) async {
    final provider = context.read<AppProvider>();
    final summary = provider.summaryFor(studentId);
    final number = parent.whatsapp ?? '';
    final message = Uri.encodeComponent(
      'ملخص متابعة ${summary.studentName} — MR-BODY\n'
      'النقاط: ${summary.points}\n'
      'نسبة الحضور: ${summary.attendanceRate.round()}٪\n'
      'متوسط الدرجات: ${summary.averageGrade.round()}٪\n'
      'واجبات مراجعة: ${summary.reviewedHomework} — متبقية: ${summary.pendingHomework}',
    );
    final url = Uri.parse('https://wa.me/$number?text=$message');
    final ok = await launchUrl(url, mode: LaunchMode.externalApplication);
    if (!ok && context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('تعذر فتح واتساب')));
    }
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    final student = provider.studentById(studentId);
    final summary = provider.summaryFor(studentId);
    final canGrades = parent.can('grades');
    final canAttendance = parent.can('attendance');
    final canBehavior = parent.can('behavior');
    final canWhatsApp = parent.can('summary_whatsapp');

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const CircleAvatar(backgroundColor: AppColors.brand800, child: Icon(Icons.school, color: Colors.white)),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(student?.name ?? 'ابني', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                      Text('${student?.gradeLevel ?? ''} — ${toArabicDigits('${summary.points}')} نقطة', style: TextStyle(color: AppColors.charcoal.withOpacity(0.6))),
                    ],
                  ),
                ),
                const Icon(Icons.star, color: AppColors.gold),
              ],
            ),
            const SizedBox(height: 12),
            if (canAttendance) ...[
              Text('الحضور: ${summary.attendanceRate.round()}٪ (${toArabicDigits('${summary.presentCount}')}/${toArabicDigits('${summary.sessionsCount}')})'),
              const SizedBox(height: 6),
              PercentBar(percent: summary.attendanceRate, color: AppColors.ChemBright),
              const SizedBox(height: 10),
            ],
            if (canGrades) ...[
              Text('متوسط الدرجات: ${summary.averageGrade.round()}٪', style: const TextStyle(fontWeight: FontWeight.bold)),
              const SizedBox(height: 10),
            ],
            if (canBehavior) Text('السلوك: ${summary.behaviorAvg.toStringAsFixed(1)} / ٥'),
            Text('الواجبات: ${toArabicDigits('${summary.reviewedHomework}')} مراجعة — ${toArabicDigits('${summary.pendingHomework}')} متبقية'),
            if (canWhatsApp) ...[
              const SizedBox(height: 14),
              SizedBox(
                width: double.infinity,
                child: OutlinedButton.icon(
                  onPressed: () => _sendWhatsApp(context),
                  icon: const Icon(Icons.chat_outlined),
                  label: const Text('ملخص واتساب فوري'),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
