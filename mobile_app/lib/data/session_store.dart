// MR-BODY — حفظ الجلسة على الجهاز (SharedPreferences)
import 'package:shared_preferences/shared_preferences.dart';

class SessionStore {
  static const _kCode = 'mrbody_session_code';
  static const _kUserId = 'mrbody_session_user_id';
  static const _kRole = 'mrbody_session_role';
  static const _kName = 'mrbody_session_name';
  static const _kGrade = 'mrbody_session_grade';

  static Future<void> save({
    required String code,
    required String userId,
    required String role,
    required String name,
    String? gradeLevel,
  }) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kCode, code);
    await prefs.setString(_kUserId, userId);
    await prefs.setString(_kRole, role);
    await prefs.setString(_kName, name);
    if (gradeLevel != null) {
      await prefs.setString(_kGrade, gradeLevel);
    } else {
      await prefs.remove(_kGrade);
    }
  }

  static Future<Map<String, String?>?> load() async {
    final prefs = await SharedPreferences.getInstance();
    final code = prefs.getString(_kCode);
    if (code == null || code.isEmpty) return null;
    return {
      'code': code,
      'userId': prefs.getString(_kUserId),
      'role': prefs.getString(_kRole),
      'name': prefs.getString(_kName),
      'gradeLevel': prefs.getString(_kGrade),
    };
  }

  static Future<void> clear() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_kCode);
    await prefs.remove(_kUserId);
    await prefs.remove(_kRole);
    await prefs.remove(_kName);
    await prefs.remove(_kGrade);
  }
}
