// MR-BODY — واجبات الطالب: التسليم بصورة الواجب
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';

import '../../core/theme.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../widgets/common_widgets.dart';

class MyHomeworkScreen extends StatelessWidget {
  const MyHomeworkScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    final homework = provider.homeworkFor(provider.user!.id)
      ..sort((a, b) => b.dueDate.compareTo(a.dueDate));

    return RefreshIndicator(
      onRefresh: provider.refresh,
      child: homework.isEmpty
          ? const EmptyState(message: 'لا توجد واجبات مسندة إليك', icon: Icons.assignment_outlined)
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: homework.length,
              itemBuilder: (context, i) {
                final hw = homework[i];
                return Card(
                  child: ListTile(
                    leading: Icon(Icons.assignment, color: homeworkStatusColor(hw.status)),
                    title: Text(hw.title, style: const TextStyle(fontWeight: FontWeight.bold)),
                    subtitle: Text('الاستحقاق: ${formatDateAr(hw.dueDate)}${hw.score != null ? ' — الدرجة ${toArabicDigits('${hw.score!.round()}')}' : ''}'),
                    trailing: StatusChip(label: hw.status.label, color: homeworkStatusColor(hw.status)),
                    onTap: () => Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => HomeworkDetail(homeworkId: hw.id)),
                    ),
                  ),
                );
              },
            ),
    );
  }
}

class HomeworkDetail extends StatefulWidget {
  final String homeworkId;
  const HomeworkDetail({super.key, required this.homeworkId});

  @override
  State<HomeworkDetail> createState() => _HomeworkDetailState();
}

class _HomeworkDetailState extends State<HomeworkDetail> {
  bool _uploading = false;
  String? _pickedPath;

  Future<void> _pickAndSubmit() async {
    final picker = ImagePicker();
    final picked = await picker.pickImage(source: ImageSource.gallery, maxWidth: 1600, imageQuality: 72);
    if (picked == null) return;
    setState(() {
      _pickedPath = picked.path;
      _uploading = true;
    });
    await context.read<AppProvider>().submitHomework(widget.homeworkId, imagePath: picked.path);
    if (mounted) {
      setState(() => _uploading = false);
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('تم تسليم الواجب بنجاح')));
    }
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    Homework? hw;
    for (final h in provider.homeworkFor(provider.user!.id)) {
      if (h.id == widget.homeworkId) hw = h;
    }
    if (hw == null) {
      return Scaffold(appBar: AppBar(title: const Text('الواجب')), body: const EmptyState(message: 'الواجب غير موجود'));
    }

    return Scaffold(
      appBar: AppBar(title: const Text('تفاصيل الواجب')),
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
                  Text('${hw.gradeLevel} — الاستحقاق ${formatDateAr(hw.dueDate)}'),
                  const SizedBox(height: 10),
                  StatusChip(label: hw.status.label, color: homeworkStatusColor(hw.status)),
                  if (hw.score != null) ...[
                    const SizedBox(height: 10),
                    Text('الدرجة: ${toArabicDigits('${hw.score!.round()}')}', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: AppColors.brand800)),
                  ],
                  if (hw.feedback != null) ...[
                    const SizedBox(height: 8),
                    Text('ملاحظة المدرس: ${hw.feedback!}', style: const TextStyle(fontWeight: FontWeight.bold)),
                  ],
                ],
              ),
            ),
          ),
          if (hw.status == HomeworkStatus.pending || hw.status == HomeworkStatus.late) ...[
            const SizedBox(height: 16),
            ElevatedButton.icon(
              onPressed: _uploading ? null : _pickAndSubmit,
              icon: _uploading
                  ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                  : const Icon(Icons.upload_outlined),
              label: const Text('تسليم الواجب (رفع صورة)'),
            ),
            const SizedBox(height: 8),
            const Text('تُضغط الصورة قبل الرفع لتوفير المساحة، وتُحذف نهائياً بعد مراجعة المدرس.', style: TextStyle(fontSize: 12)),
          ],
          if (_pickedPath != null) ...[
            const SizedBox(height: 12),
            Text('الصورة المرفقة: $_pickedPath', style: const TextStyle(fontSize: 12)),
          ],
        ],
      ),
    );
  }
}
