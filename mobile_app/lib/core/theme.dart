// MR-BODY — الهوية البصرية (مطابقة لموقع الويب)
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppColors {
  static const Color brand900 = Color(0xFF143A24); // العباءة الغامقة
  static const Color brand800 = Color(0xFF1F5134); // الأساسي
  static const Color Chem = Color(0xFF4ADE80); // المحلول
  static const Color ChemBright = Color(0xFF22C55E);
  static const Color gold = Color(0xFFC9A227); // حروف AK
  static const Color goldBright = Color(0xFFEAB308);
  static const Color mint = Color(0xFFF0F7F1); // الخلفية
  static const Color charcoal = Color(0xFF1E2421); // النصوص
  static const Color danger = Color(0xFFDC2626);
  static const Color amber = Color(0xFFD97706);
}

ThemeData buildAppTheme() {
  final base = ThemeData.light(useMaterial3: true);
  final textTheme = GoogleFonts.cairoTextTheme(base.textTheme);

  return ThemeData(
    useMaterial3: true,
    scaffoldBackgroundColor: AppColors.mint,
    colorScheme: ColorScheme.fromSeed(
      seedColor: AppColors.brand800,
      primary: AppColors.brand800,
      secondary: AppColors.ChemBright,
      surface: Colors.white,
    ),
    textTheme: textTheme,
    appBarTheme: const AppBarTheme(
      backgroundColor: AppColors.brand800,
      foregroundColor: Colors.white,
      centerTitle: true,
      elevation: 0,
    ),
    cardTheme: CardTheme(
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
        side: const BorderSide(color: Color(0x141F5134)),
      ),
      color: Colors.white,
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ButtonStyle(
        backgroundColor: const WidgetStatePropertyAll<Color>(AppColors.brand800),
        foregroundColor: const WidgetStatePropertyAll<Color>(Colors.white),
        padding: const WidgetStatePropertyAll<EdgeInsetsGeometry>(
          EdgeInsets.symmetric(horizontal: 20, vertical: 14),
        ),
        shape: WidgetStatePropertyAll<OutlinedBorder>(
          RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        ),
        textStyle: const WidgetStatePropertyAll<TextStyle>(
          TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
        ),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: ButtonStyle(
        foregroundColor: const WidgetStatePropertyAll<Color>(AppColors.brand800),
        side: const WidgetStatePropertyAll<BorderSide>(
          BorderSide(color: AppColors.brand800),
        ),
        padding: const WidgetStatePropertyAll<EdgeInsetsGeometry>(
          EdgeInsets.symmetric(horizontal: 20, vertical: 14),
        ),
        shape: WidgetStatePropertyAll<OutlinedBorder>(
          RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        ),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: Colors.white,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: const BorderSide(color: Color(0x331F5134)),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: const BorderSide(color: Color(0x331F5134)),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: const BorderSide(color: AppColors.ChemBright, width: 2),
      ),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
    ),
    bottomNavigationBarTheme: const BottomNavigationBarThemeData(
      backgroundColor: Colors.white,
      selectedItemColor: AppColors.brand800,
      unselectedItemColor: Color(0x991E2421),
      type: BottomNavigationBarType.fixed,
    ),
    chipTheme: ChipThemeData(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
    ),
  );
}
