// MR-BODY — إدخال درجات الامتحانات الأسبوعية
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/theme.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../widgets/common_widgets.dart';

class GradesScreen extends StatefulWidget {
  const GradesScreen({super.key});

  @override
  State<GradesScreen> createState() => _GradesScreenState();
}

class _GradesScreenState extends State<GradesScreen> {
  String? _examId;

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    final exams = provider.exams;
    _examId ??= exams.isEmpty ? null : exams.first.id;
    final students = provider.students;

    return RefreshIndicator(
      onRefresh: provider.refresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const SectionTitle('اختر الامتحان', icon: Icons.quiz_outlined),
          if (exams.isEmpty)
            const EmptyState(message: 'لا توجد امتحانات بعد', icon: Icons.quiz_outlined)
          else ...[
            DropdownButtonFormField<String>(
              value: _examId,
              decoration: const InputDecoration(labelText: 'الامتحان الأسبوعي'),
              items: exams
                  .map((e) => DropdownMenuItem(value: e.id, child: Text('${e.title} — ${formatDateShortAr(e.date)}')))
                  .toList(),
              onChanged: (v) => setState(() => _examId = v),
            ),
            const SizedBox(height: 12),
            for (final s in students)
              _GradeRow(student: s, examId: _examId!),
          ],
        ],
      ),
    );
  }
}

class _GradeRow extends StatelessWidget {
  final Student student;
  final String examId;
  const _GradeRow({required this.student, required this.examId});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    ExamGrade? grade;
    for (final g in provider.gradesFor(student.id)) {
      if (g.examId == examId) grade = g;
    }

    return Card(
      child: ListTile(
        title: Text(student.name, style: const TextStyle(fontWeight: FontWeight.bold)),
        subtitle: Text(student.gradeLevel),
        trailing: SizedBox(
          width: 110,
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  key: ValueKey('${student.id}-$examId-${grade?.score ?? ''}'),
                  controller: TextEditingController(text: grade == null ? '' : grade.score.toStringAsFixed(0)),
                  keyboardType: const TextInputType.numberWithOptions(decimal: true),
                  textAlign: TextAlign.center,
                  decoration: const InputDecoration(
                    labelText: 'الدرجة',
                    isDense: true,
                    contentPadding: EdgeInsets.symmetric(horizontal: 8, vertical: 10),
                  ),
                  onSubmitted: (v) async {
                    final score = double.tryParse(v.trim());
                    if (score != null) {
                      await provider.setGrade(examId, student.id, score);
                      if (context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('تم حفظ الدرجة')));
                      }
                    }
                  },
                ),
              ),
              const SizedBox(width: 4),
              Text(
                grade == null ? '' : '${toArabicDigits('${grade.percent.round()}')}٪',
                style: TextStyle(
                  fontWeight: FontWeight.bold,
                  color: grade == null ? AppColors.charcoal : gradeColor(grade.percent),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
