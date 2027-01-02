// MR-BODY — تسجيل الدخول الموحد بكود (نفس الويب)
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../core/config.dart';
import '../core/theme.dart';
import '../models/models.dart';
import '../providers/app_provider.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _controller = TextEditingController();
  final _focus = FocusNode();

  @override
  void dispose() {
    _controller.dispose();
    _focus.dispose();
    super.dispose();
  }

  Future<void> _submit([String? preset]) async {
    final code = (preset ?? _controller.text).trim().toUpperCase();
    if (code.isEmpty) return;
    await context.read<AppProvider>().login(code);
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    final detected = detectRoleFromCode(_controller.text);

    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const SizedBox(height: 32),
              Center(
                child: Container(
                  width: 88,
                  height: 88,
                  decoration: BoxDecoration(
                    color: AppColors.brand800,
                    borderRadius: BorderRadius.circular(26),
                  ),
                  child: const Icon(Icons.school, color: Colors.white, size: 48),
                ),
              ),
              const SizedBox(height: 16),
              const Center(
                child: Text(
                  AppConfig.appName,
                  style: TextStyle(fontSize: 28, fontWeight: FontWeight.bold, color: AppColors.brand900),
                ),
              ),
              const Center(
                child: Text('تسجيل دخول موحد — المدرس / الطالب / ولي الأمر', style: TextStyle(color: AppColors.charcoal)),
              ),
              const SizedBox(height: 28),
              TextField(
                controller: _controller,
                focusNode: _focus,
                textDirection: TextDirection.ltr,
                textAlign: TextAlign.center,
                style: const TextStyle(fontSize: 18, letterSpacing: 2, fontWeight: FontWeight.bold),
                decoration: const InputDecoration(
                  labelText: 'كود الدخول',
                  hintText: 'MRB-ST-XXXXXX',
                  prefixIcon: Icon(Icons.key_outlined),
                ),
                onChanged: (_) => setState(() {}),
                onSubmitted: (_) => _submit(),
                textCapitalization: TextCapitalization.characters,
                autocorrect: false,
                enableSuggestions: false,
              ),
              if (detected != null) ...[
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                  decoration: BoxDecoration(
                    color: AppColors.Chem.withOpacity(0.15),
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(Icons.verified_outlined, size: 18, color: AppColors.brand800),
                      const SizedBox(width: 8),
                      Text('تم التعرف على نوع الحساب: ${detected.label}', style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.brand800)),
                    ],
                  ),
                ),
              ],
              if (provider.error != null) ...[
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  decoration: BoxDecoration(
                    color: AppColors.danger.withOpacity(0.08),
                    border: Border.all(color: AppColors.danger.withOpacity(0.3)),
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: Text(provider.error!, textAlign: TextAlign.center, style: const TextStyle(color: AppColors.danger, fontWeight: FontWeight.bold)),
                ),
              ],
              const SizedBox(height: 20),
              ElevatedButton.icon(
                onPressed: provider.loading ? null : () => _submit(),
                icon: provider.loading
                    ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                    : const Icon(Icons.login),
                label: const Text('دخول'),
              ),
              if (provider.isDemo) ...[
                const SizedBox(height: 28),
                const Divider(),
                const Text('أكواد تجريبية للتجربة فقط:', textAlign: TextAlign.center, style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold)),
                const SizedBox(height: 12),
                Row(
                  children: [
                    _DemoCodeButton(label: 'المدرس', code: 'MRB-T-000001', icon: Icons.person_outline, onTap: () => _submit('MRB-T-000001')),
                    _DemoCodeButton(label: 'الطالب', code: 'MRB-ST-000001', icon: Icons.school_outlined, onTap: () => _submit('MRB-ST-000001')),
                    _DemoCodeButton(label: 'ولي الأمر', code: 'MRB-P-000001', icon: Icons.family_restroom_outlined, onTap: () => _submit('MRB-P-000001')),
                  ],
                ),
                const SizedBox(height: 12),
                const Text(
                  'كود المدرس يختلف عن كود الطالب وكود ولي الأمر — يُنشئها المدرس من التطبيق',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 12, color: AppColors.charcoal),
                ),
              ],
              const SizedBox(height: 24),
              const Center(child: Text('MR-BODY © 2026', style: TextStyle(fontSize: 12, color: AppColors.charcoal))),
            ],
          ),
        ),
      ),
    );
  }
}

class _DemoCodeButton extends StatelessWidget {
  final String label;
  final String code;
  final IconData icon;
  final VoidCallback onTap;
  const _DemoCodeButton({required this.label, required this.code, required this.icon, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 4),
        child: OutlinedButton(
          onPressed: onTap,
          style: OutlinedButton.styleFrom(padding: const EdgeInsets.symmetric(vertical: 12)),
          child: Column(
            children: [
              Icon(icon, size: 20),
              const SizedBox(height: 4),
              Text(label, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
              Text(code, textDirection: TextDirection.ltr, style: const TextStyle(fontSize: 9)),
            ],
          ),
        ),
      ),
    );
  }
}
