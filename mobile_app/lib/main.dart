// MR-BODY — نقطة دخول التطبيق (Flutter/Dart)
// وضع العرض: يعمل فوراً بدون أي إعداد.
// وضع Supabase: flutter build apk --release --dart-define=SUPABASE_URL=... --dart-define=SUPABASE_ANON_KEY=...

import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import 'app.dart';
import 'core/config.dart';
import 'providers/app_provider.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  if (AppConfig.isSupabaseConfigured) {
    await Supabase.initialize(
      url: AppConfig.supabaseUrl,
      anonKey: AppConfig.supabaseAnonKey,
    );
  }

  runApp(
    ChangeNotifierProvider(
      create: (_) => AppProvider(),
      child: const MrBodyApp(),
    ),
  );
}
