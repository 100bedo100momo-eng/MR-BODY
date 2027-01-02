// MR-BODY — طبقة Supabase (وضع الإنتاج)
// تسجيل الدخول عبر Edge Function auth-by-code ثم قراءة/كتابة عبر PostgREST مع RLS.
// تُستخدم فقط عند تمرير --dart-define=SUPABASE_URL و SUPABASE_ANON_KEY.

import 'package:supabase_flutter/supabase_flutter.dart';

import '../models/models.dart';

class SupabaseService {
  SupabaseClient get _client => Supabase.instance.client;

  // POST /functions/v1/auth-by-code { "code": "..." }
  // يعيد { user, accessToken } أو null عند فشل الكود
  Future<({AppUser user, String? accessToken})?> loginByCode(String code) async {
    try {
      final res = await _client.functions.invoke(
        'auth-by-code',
        body: {'code': code.trim().toUpperCase()},
      );
      if (res.status < 200 || res.status >= 300) return null;
      final data = res.data;
      if (data is! Map) return null;
      final studentId = data['student_id']?.toString();
      if (studentId == null) return null;

      final profile = await _client
          .from('profiles')
          .select('*')
          .eq('id', studentId)
          .maybeSingle();
      if (profile == null) return null;

      return (
        user: AppUser(
          id: profile['id'].toString(),
          name: profile['full_name']?.toString() ?? 'مستخدم MR-BODY',
          role: roleFromString(profile['role']?.toString()),
          phone: profile['phone']?.toString(),
          gradeLevel: profile['grade_level']?.toString(),
        ),
        accessToken: data['access_token']?.toString(),
      );
    } catch (_) {
      return null;
    }
  }

  Future<List<Student>> getStudents() async {
    final data = await _client
        .from('students')
        .select('id, grade_level, class_name, points, profiles!inner(full_name, phone)')
        .order('points', ascending: false);
    return (data as List).map((r) {
      final row = r as Map<String, dynamic>;
      final profile = row['profiles'] as Map<String, dynamic>?;
      return Student(
        id: row['id'].toString(),
        name: profile?['full_name']?.toString() ?? 'طالب',
        gradeLevel: row['grade_level']?.toString() ?? '',
        className: row['class_name']?.toString() ?? '',
        points: (row['points'] as num?)?.toInt() ?? 0,
        phone: profile?['phone']?.toString(),
      );
    }).toList();
  }

  Future<List<AttendanceRecord>> getAttendance({String? studentId}) async {
    var query = _client.from('attendance').select('*').order('session_date', ascending: false);
    if (studentId != null) query = query.eq('student_id', studentId);
    final data = await query;
    return (data as List).map((r) {
      final row = r as Map<String, dynamic>;
      return AttendanceRecord(
        id: row['id'].toString(),
        studentId: row['student_id'].toString(),
        date: row['session_date']?.toString() ?? '',
        status: attendanceFromString(row['status']?.toString()),
        notes: row['notes']?.toString(),
        source: row['source']?.toString() ?? 'manual',
      );
    }).toList();
  }

  Future<List<WeeklyExam>> getExams() async {
    final data = await _client.from('weekly_exams').select('*').order('exam_date', ascending: true);
    return (data as List).map((r) {
      final row = r as Map<String, dynamic>;
      return WeeklyExam(
        id: row['id'].toString(),
        title: row['title']?.toString() ?? 'امتحان',
        date: row['exam_date']?.toString() ?? '',
        gradeLevel: row['grade_level']?.toString() ?? '',
        weekNumber: (row['week_number'] as num?)?.toInt(),
      );
    }).toList();
  }

  Future<List<ExamGrade>> getGrades({String? studentId}) async {
    var query = _client.from('exam_grades').select('*');
    if (studentId != null) query = query.eq('student_id', studentId);
    final data = await query;
    return (data as List).map((r) {
      final row = r as Map<String, dynamic>;
      return ExamGrade(
        id: row['id'].toString(),
        examId: row['exam_id'].toString(),
        studentId: row['student_id'].toString(),
        score: (row['score'] as num?)?.toDouble() ?? 0,
        maxScore: (row['max_score'] as num?)?.toDouble() ?? 100,
        notes: row['notes']?.toString(),
      );
    }).toList();
  }

  Future<List<SessionEvaluation>> getEvaluations(String studentId) async {
    final data = await _client
        .from('session_evaluations')
        .select('*')
        .eq('student_id', studentId)
        .order('session_date', ascending: false);
    return (data as List).map((r) {
      final row = r as Map<String, dynamic>;
      return SessionEvaluation(
        id: row['id'].toString(),
        studentId: row['student_id'].toString(),
        date: row['session_date']?.toString() ?? '',
        participation: (row['participation'] as num?)?.toInt() ?? 3,
        focus: (row['focus'] as num?)?.toInt() ?? 3,
        behavior: (row['behavior'] as num?)?.toInt() ?? 3,
        comment: row['comment']?.toString(),
      );
    }).toList();
  }

  Future<List<Homework>> getHomework({String? studentId}) async {
    var query = _client.from('homework').select('*').order('created_at', ascending: false);
    if (studentId != null) query = query.eq('student_id', studentId);
    final data = await query;
    return (data as List).map((r) {
      final row = r as Map<String, dynamic>;
      return Homework(
        id: row['id'].toString(),
        studentId: row['student_id'].toString(),
        title: row['title']?.toString() ?? 'واجب',
        gradeLevel: row['grade_level']?.toString() ?? '',
        dueDate: row['due_date']?.toString() ?? '',
        status: homeworkFromString(row['status']?.toString()),
        imagePath: row['image_path']?.toString(),
        imageBytes: (row['image_bytes'] as num?)?.toInt(),
        originalBytes: (row['original_bytes'] as num?)?.toInt(),
        submittedAt: row['submitted_at']?.toString(),
        reviewedAt: row['reviewed_at']?.toString(),
        score: (row['score'] as num?)?.toDouble(),
        feedback: row['feedback']?.toString(),
      );
    }).toList();
  }

  Future<List<Material>> getMaterials() async {
    final data = await _client.from('materials').select('*').order('created_at', ascending: false);
    return (data as List).map((r) {
      final row = r as Map<String, dynamic>;
      return Material(
        id: row['id'].toString(),
        title: row['title']?.toString() ?? 'ملزمة',
        gradeLevel: row['grade_level']?.toString() ?? '',
        weekNumber: (row['week_number'] as num?)?.toInt(),
        category: materialFromString(row['category']?.toString()),
        filePath: row['file_path']?.toString() ?? '',
        fileSize: (row['file_size'] as num?)?.toInt(),
        createdAt: row['created_at']?.toString() ?? '',
      );
    }).toList();
  }

  Future<List<Announcement>> getAnnouncements() async {
    final data = await _client.from('announcements').select('*').order('created_at', ascending: false);
    return (data as List).map((r) {
      final row = r as Map<String, dynamic>;
      final target = row['target_role']?.toString();
      return Announcement(
        id: row['id'].toString(),
        title: row['title']?.toString() ?? '',
        body: row['body']?.toString() ?? '',
        urgent: row['is_urgent'] == true,
        targetRole: target == null ? null : roleFromString(target),
        createdAt: row['created_at']?.toString() ?? '',
      );
    }).toList();
  }

  Future<List<Parent>> getParents() async {
    final data = await _client.from('parents').select('*, profiles(full_name, phone)');
    final result = <Parent>[];
    for (final r in data as List) {
      final row = r as Map<String, dynamic>;
      final id = row['id'].toString();
      final links = await _client.from('parent_students').select('student_id').eq('parent_id', id);
      final profile = row['profiles'] as Map<String, dynamic>?;
      final perms = row['permissions'];
      result.add(Parent(
        id: id,
        name: profile?['full_name']?.toString() ?? 'ولي أمر',
        phone: profile?['phone']?.toString(),
        whatsapp: row['whatsapp_number']?.toString(),
        studentIds: (links as List).map((l) => (l as Map)['student_id'].toString()).toList(),
        permissions: perms is Map
            ? perms.map((k, v) => MapEntry(k.toString(), v == true))
            : const {},
      ));
    }
    return result;
  }

  // --- الكتابة ---

  Future<void> reviewHomework(String id, {double? score, String? feedback}) async {
    await _client.from('homework').update({
      'status': 'reviewed',
      'reviewed_at': DateTime.now().toIso8601String(),
      'score': score,
      'feedback': feedback,
      // Zero-Bloat: حذف الصورة نهائياً بعد المراجعة
      'image_path': null,
    }).eq('id', id);
  }

  Future<void> submitHomework(String id) async {
    await _client.from('homework').update({
      'status': 'submitted',
      'submitted_at': DateTime.now().toIso8601String(),
    }).eq('id', id);
  }

  Future<void> setGrade(String examId, String studentId, double score) async {
    await _client.from('exam_grades').upsert({
      'exam_id': examId,
      'student_id': studentId,
      'score': score,
      'max_score': 100,
    }, onConflict: 'exam_id,student_id');
  }

  Future<void> addAnnouncement({required String title, required String body, required bool urgent, Role? targetRole}) async {
    await _client.from('announcements').insert({
      'title': title,
      'body': body,
      'is_urgent': urgent,
      'target_role': targetRole?.name,
    });
  }

  Future<void> setAttendance(String studentId, String date, AttendanceStatus status) async {
    await _client.from('attendance').upsert({
      'student_id': studentId,
      'session_date': date,
      'status': status.name,
      'source': 'manual',
    }, onConflict: 'student_id,session_date');
  }
}
