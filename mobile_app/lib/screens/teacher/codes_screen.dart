// MR-BODY — إدارة أكواد الدخول (وضع العرض)
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/theme.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../widgets/common_widgets.dart';

class CodesScreen extends StatelessWidget {
  const CodesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();

    if (!provider.isDemo) {
      return const EmptyState(
        message: 'في وضع Supabase تُنشأ الأكواد من لوحة الويب (صفحة المدرس) وتُخزّن مشفّرة في قاعدة البيانات.',
        icon: Icons.key_off_outlined,
      );
    }

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        ElevatedButton.icon(
          onPressed: () => _showGenerateDialog(context),
          icon: const Icon(Icons.add),
          label: const Text('توليد كود دخول جديد'),
        ),
        const SectionTitle('الأكواد الحالية', icon: Icons.key_outlined),
        for (final c in provider.codes)
          Card(
            child: ListTile(
              leading: Icon(c.isActive ? Icons.key : Icons.key_off, color: c.isActive ? AppColors.brand800 : AppColors.charcoal.withOpacity(0.4)),
              title: Text(c.code, textDirection: TextDirection.ltr, style: const TextStyle(fontWeight: FontWeight.bold, letterSpacing: 1)),
              subtitle: Text('${c.role.label}${c.studentId != null ? ' — ${provider.studentById(c.studentId!)?.name ?? ''}' : ''}'),
              trailing: StatusChip(label: c.isActive ? 'نشط' : 'موقوف', color: c.isActive ? AppColors.ChemBright : AppColors.danger),
            ),
          ),
      ],
    );
  }

  Future<void> _showGenerateDialog(BuildContext context) async {
    Role role = Role.student;
    String? studentId;
    final provider = context.read<AppProvider>();

    final result = await showDialog<String>(
      context: context,
      builder: (dialogContext) {
        return StatefulBuilder(
          builder: (dialogContext, setDialogState) {
            return AlertDialog(
              title: const Text('توليد كود دخول'),
              content: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  DropdownButtonFormField<Role>(
                    value: role,
                    decoration: const InputDecoration(labelText: 'الدور'),
                    items: Role.values.map((r) => DropdownMenuItem(value: r, child: Text(r.label))).toList(),
                    onChanged: (v) => setDialogState(() => role = v ?? Role.student),
                  ),
                  if (role == Role.student) ...[
                    const SizedBox(height: 12),
                    DropdownButtonFormField<String>(
                      value: studentId,
                      decoration: const InputDecoration(labelText: 'الطالب'),
                      items: provider.students.map((s) => DropdownMenuItem(value: s.id, child: Text(s.name))).toList(),
                      onChanged: (v) => setDialogState(() => studentId = v),
                    ),
                  ],
                ],
              ),
              actions: [
                TextButton(onPressed: () => Navigator.of(dialogContext).pop(), child: const Text('إلغاء')),
                ElevatedButton(
                  onPressed: () => Navigator.of(dialogContext).pop('generate'),
                  child: const Text('توليد'),
                ),
              ],
            );
          },
        );
      },
    );

    if (result == 'generate') {
      final code = await provider.generateCode(role, studentId: studentId);
      if (code != null && context.mounted) {
        showDialog<void>(
          context: context,
          builder: (_) => AlertDialog(
            title: const Text('تم توليد الكود'),
            content: SelectableText(code, textDirection: TextDirection.ltr, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, letterSpacing: 2)),
            actions: [
              ElevatedButton(onPressed: () => Navigator.of(context).pop(), child: const Text('تم')),
            ],
          ),
        );
      }
    }
  }
}
