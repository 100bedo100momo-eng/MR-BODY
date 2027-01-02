// MR-BODY — شاشة البداية
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../core/config.dart';
import '../core/theme.dart';
import '../providers/app_provider.dart';
import 'home_shell.dart';
import 'login_screen.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<AppProvider>().restoreSession();
    });
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();
    if (provider.restoring) {
      return Scaffold(
        body: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              _BrandMark(),
              const SizedBox(height: 24),
              const CircularProgressIndicator(color: AppColors.brand800),
            ],
          ),
        ),
      );
    }
    if (provider.isLoggedIn) {
      return const HomeShell();
    }
    return const LoginScreen();
  }
}

class _BrandMark extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Container(
          width: 96,
          height: 96,
          decoration: BoxDecoration(
            color: AppColors.brand800,
            borderRadius: BorderRadius.circular(28),
          ),
          child: const Icon(Icons.school, color: Colors.white, size: 52),
        ),
        const SizedBox(height: 16),
        const Text(
          AppConfig.appName,
          style: TextStyle(fontSize: 30, fontWeight: FontWeight.bold, color: AppColors.brand900),
        ),
        const SizedBox(height: 4),
        const Text(AppConfig.appTagline, style: TextStyle(color: AppColors.charcoal)),
      ],
    );
  }
}
