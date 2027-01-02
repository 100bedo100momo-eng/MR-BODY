// MR-BODY — مكتبة الملازم والبوسترات (PDF)
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/theme.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../widgets/common_widgets.dart';

class MaterialsScreen extends StatelessWidget {
  const MaterialsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    final materials = provider.materials;

    return RefreshIndicator(
      onRefresh: provider.refresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          if (provider.user!.role.isStaff)
            ElevatedButton.icon(
              onPressed: () => Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const AddMaterialScreen()),
              ),
              icon: const Icon(Icons.add),
              label: const Text('إضافة ملزمة / بوستر'),
            ),
          const SizedBox(height: 8),
          if (materials.isEmpty)
            const EmptyState(message: 'لا توجد ملازم بعد', icon: Icons.menu_book_outlined)
          else
            for (final m in materials)
              Card(
                child: ListTile(
                  leading: const Icon(Icons.picture_as_pdf_outlined, color: AppColors.danger),
                  title: Text(m.title, style: const TextStyle(fontWeight: FontWeight.bold)),
                  subtitle: Text('${m.category.label} — ${m.gradeLevel}${m.weekNumber != null ? ' — الأسبوع ${toArabicDigits('${m.weekNumber}')} ' : ''} — ${formatBytes(m.fileSize)}'),
                  trailing: Text(formatDateShortAr(m.createdAt), style: TextStyle(fontSize: 11, color: AppColors.charcoal.withOpacity(0.5))),
                ),
              ),
        ],
      ),
    );
  }
}

class AddMaterialScreen extends StatefulWidget {
  const AddMaterialScreen({super.key});

  @override
  State<AddMaterialScreen> createState() => _AddMaterialScreenState();
}

class _AddMaterialScreenState extends State<AddMaterialScreen> {
  final _titleController = TextEditingController();
  final _gradeController = TextEditingController(text: 'الثالث الإعدادي');
  MaterialCategory _category = MaterialCategory.booklet;

  @override
  void dispose() {
    _titleController.dispose();
    _gradeController.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (_titleController.text.trim().isEmpty) return;
    await context.read<AppProvider>().addMaterial(
          title: _titleController.text.trim(),
          gradeLevel: _gradeController.text.trim(),
          category: _category,
        );
    if (mounted) Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('إضافة ملزمة')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          TextField(controller: _titleController, decoration: const InputDecoration(labelText: 'عنوان الملزمة')),
          const SizedBox(height: 12),
          TextField(controller: _gradeController, decoration: const InputDecoration(labelText: 'الصف الدراسي')),
          const SizedBox(height: 12),
          DropdownButtonFormField<MaterialCategory>(
            value: _category,
            decoration: const InputDecoration(labelText: 'النوع'),
            items: MaterialCategory.values.map((c) => DropdownMenuItem(value: c, child: Text(c.label))).toList(),
            onChanged: (v) => setState(() => _category = v ?? MaterialCategory.booklet),
          ),
          const SizedBox(height: 8),
          const Text('ملاحظة: في وضع العرض تُضاف الملزمة بملف تجريبي؛ في Supabase تُرفع PDF إلى Storage.', style: TextStyle(fontSize: 12)),
          const SizedBox(height: 16),
          ElevatedButton.icon(onPressed: _save, icon: const Icon(Icons.save_outlined), label: const Text('حفظ')),
        ],
      ),
    );
  }
}
