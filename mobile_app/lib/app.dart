// MR-BODY — جذر التطبيق: RTL عربي + الهوية البصرية
import 'package:flutter/material.dart';

import 'core/config.dart';
import 'core/theme.dart';
import 'screens/splash_screen.dart';

class MrBodyApp extends StatelessWidget {
  const MrBodyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: AppConfig.appName,
      debugShowCheckedModeBanner: false,
      theme: buildAppTheme(),
      locale: const Locale('ar'),
      supportedLocales: const [Locale('ar'), Locale('en')],
      // اتجاه RTL ثابت مثل موقع الويب
      builder: (context, child) {
        return Directionality(
          textDirection: TextDirection.rtl,
          child: child ?? const SizedBox.shrink(),
        );
      },
      home: const SplashScreen(),
    );
  }
}
