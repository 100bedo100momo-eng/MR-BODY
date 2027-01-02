# MR-BODY — ProGuard rules (release)
# Flutter handles most shrinking; keep Supabase models safe.
-keep class io.flutter.app.** { *; }
-keep class io.flutter.plugin.** { *; }
