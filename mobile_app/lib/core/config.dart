// MR-BODY — إعدادات التطبيق
// وضع العرض (Demo): يعمل فوراً ببيانات تجريبية بدون أي إعداد.
// وضع Supabase: مرّر القيم عند البناء:
//   flutter build apk --release \
//     --dart-define=SUPABASE_URL=https://your-project-ref.supabase.co \
//     --dart-define=SUPABASE_ANON_KEY=your-anon-key

class AppConfig {
  static const String supabaseUrl =
      String.fromEnvironment('SUPABASE_URL', defaultValue: '');
  static const String supabaseAnonKey =
      String.fromEnvironment('SUPABASE_ANON_KEY', defaultValue: '');

  static bool get isSupabaseConfigured =>
      supabaseUrl.isNotEmpty && supabaseAnonKey.isNotEmpty;

  static const String appName = 'MR-BODY';
  static const String appTagline = 'منصة متابعة الطلاب وأولياء الأمور';
}
