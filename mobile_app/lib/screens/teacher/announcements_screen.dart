// MR-BODY — شريط الإعلانات العاجلة
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../core/theme.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../widgets/common_widgets.dart';

class AnnouncementsScreen extends StatelessWidget {
  const AnnouncementsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    final role = provider.user!.role;
    final list = provider.announcementsFor(role);

    return RefreshIndicator(
      onRefresh: provider.refresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          if (role.isStaff)
            ElevatedButton.icon(
              onPressed: () => Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const AddAnnouncementScreen()),
              ),
              icon: const Icon(Icons.add),
              label: const Text('إعلان جديد'),
            ),
          const SizedBox(height: 8),
          if (list.isEmpty)
            const EmptyState(message: 'لا توجد إعلانات', icon: Icons.campaign_outlined)
          else
            for (final a in list) AnnouncementCard(announcement: a),
        ],
      ),
    );
  }
}

class AddAnnouncementScreen extends StatefulWidget {
  const AddAnnouncementScreen({super.key});

  @override
  State<AddAnnouncementScreen> createState() => _AddAnnouncementScreenState();
}

class _AddAnnouncementScreenState extends State<AddAnnouncementScreen> {
  final _titleController = TextEditingController();
  final _bodyController = TextEditingController();
  bool _urgent = false;
  Role? _targetRole;

  @override
  void dispose() {
    _titleController.dispose();
    _bodyController.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (_titleController.text.trim().isEmpty || _bodyController.text.trim().isEmpty) return;
    await context.read<AppProvider>().addAnnouncement(
          title: _titleController.text.trim(),
          body: _bodyController.text.trim(),
          urgent: _urgent,
          targetRole: _targetRole,
        );
    if (mounted) Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('إعلان جديد')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          TextField(controller: _titleController, decoration: const InputDecoration(labelText: 'العنوان')),
          const SizedBox(height: 12),
          TextField(controller: _bodyController, maxLines: 4, decoration: const InputDecoration(labelText: 'نص الإعلان')),
          SwitchListTile(
            title: const Text('إعلان عاجل'),
            value: _urgent,
            onChanged: (v) => setState(() => _urgent = v),
          ),
          DropdownButtonFormField<Role?>(
            value: _targetRole,
            decoration: const InputDecoration(labelText: 'الاستهداف'),
            items: [
              const DropdownMenuItem(value: null, child: Text('الجميع')),
              ...Role.values.map((r) => DropdownMenuItem(value: r, child: Text(r.label))),
            ],
            onChanged: (v) => setState(() => _targetRole = v),
          ),
          const SizedBox(height: 16),
          ElevatedButton.icon(onPressed: _save, icon: const Icon(Icons.send_outlined), label: const Text('نشر الإعلان')),
        ],
      ),
    );
  }
}
