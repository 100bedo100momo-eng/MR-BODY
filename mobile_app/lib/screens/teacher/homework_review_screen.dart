// MR-BODY — قائمة مراجعة الواجبات (Zero-Bloat: تُحذف الصورة بعد المراجعة)
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/theme.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../widgets/common_widgets.dart';

class HomeworkReviewScreen extends StatelessWidget {
  const HomeworkReviewScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    final all = [...provider.allHomework]
      ..sort((a, b) => (b.submittedAt ?? '').compareTo(a.submittedAt ?? ''));

    return RefreshIndicator(
      onRefresh: provider.refresh,
      child: all.isEmpty
          ? const EmptyState(message: 'لا توجد واجبات بعد', icon: Icons.assignment_outlined)
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: all.length,
              itemBuilder: (context, i) {
                final hw = all[i];
                final student = provider.studentById(hw.studentId);
                return Card(
                  child: ListTile(
                    leading: Icon(Icons.assignment, color: homeworkStatusColor(hw.status)),
                    title: Text(hw.title, style: const TextStyle(fontWeight: FontWeight.bold)),
                    subtitle: Text('${student?.name ?? 'طالب'} — الاستحقاق ${formatDateShortAr(hw.dueDate)}'),
                    trailing: StatusChip(label: hw.status.label, color: homeworkStatusColor(hw.status)),
                    onTap: () => Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => HomeworkReviewDetail(homeworkId: hw.id)),
                    ),
                  ),
                );
              },
            ),
    );
  }
}

class HomeworkReviewDetail extends StatefulWidget {
  final String homeworkId;
  const HomeworkReviewDetail({super.key, required this.homeworkId});

  @override
  State<HomeworkReviewDetail> createState() => _HomeworkReviewDetailState();
}

class _HomeworkReviewDetailState extends State<HomeworkReviewDetail> {
  final _scoreController = TextEditingController();
  final _feedbackController = TextEditingController();

  @override
  void dispose() {
    _scoreController.dispose();
    _feedbackController.dispose();
    super.dispose();
  }

  Future<void> _review() async {
    final provider = context.read<AppProvider>();
    final score = double.tryParse(_scoreController.text.trim());
    await provider.reviewHomework(
      widget.homeworkId,
      score: score,
      feedback: _feedbackController.text.trim().isEmpty ? null : _feedbackController.text.trim(),
    );
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('تمت المراجعة وحُذفت الصورة نهائياً (Zero-Bloat)')),
      );
      Navigator.of(context).pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    Homework? hw;
    for (final h in provider.allHomework) {
      if (h.id == widget.homeworkId) hw = h;
    }
    if (hw == null) {
      return Scaffold(appBar: AppBar(title: const Text('الواجب')), body: const EmptyState(message: 'الواجب غير موجود'));
    }
    final student = provider.studentById(hw.studentId);

    return Scaffold(
      appBar: AppBar(title: const Text('مراجعة الواجب')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(hw.title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 6),
                  Text('${student?.name ?? 'طالب'} — ${hw.gradeLevel}'),
                  Text('الاستحقاق: ${formatDateAr(hw.dueDate)}'),
                  if (hw.submittedAt != null) Text('سُلّم في: ${formatDateAr(hw.submittedAt)}'),
                  const SizedBox(height: 10),
                  StatusChip(label: hw.status.label, color: homeworkStatusColor(hw.status)),
                  if (hw.imagePath != null) ...[
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        const Icon(Icons.image_outlined, size: 18),
                        const SizedBox(width: 6),
                        Text('صورة الواجب: ${formatBytes(hw.imageBytes)} (الأصل ${formatBytes(hw.originalBytes)})'),
                      ],
                    ),
                  ],
                  if (hw.feedback != null) ...[
                    const SizedBox(height: 10),
                    Text('ملاحظة المدرس: ${hw.feedback!}', style: const TextStyle(fontWeight: FontWeight.bold)),
                  ],
                ],
              ),
            ),
          ),
          if (hw.status == HomeworkStatus.submitted || hw.status == HomeworkStatus.late) ...[
            const SectionTitle('المراجعة', icon: Icons.rate_review_outlined),
            TextField(
              controller: _scoreController,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: const InputDecoration(labelText: 'الدرجة (من 20)'),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _feedbackController,
              maxLines: 3,
              decoration: const InputDecoration(labelText: 'ملاحظة للطالب'),
            ),
            const SizedBox(height: 16),
            ElevatedButton.icon(
              onPressed: _review,
              icon: const Icon(Icons.check_circle_outline),
              label: const Text('تمت المراجعة (حذف الصورة نهائياً)'),
            ),
          ],
        ],
      ),
    );
  }
}
