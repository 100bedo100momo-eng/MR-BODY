// MR-BODY — إدارة حالة التطبيق (Provider)
// وضع العرض: بيانات تجريبية محلية (نفس أكواد الويب).
// وضع Supabase: بيانات حقيقية عبر SupabaseService.

import 'package:flutter/foundation.dart';

import '../core/config.dart';
import '../data/demo_data.dart';
import '../data/session_store.dart';
import '../data/supabase_service.dart';
import '../models/models.dart';

class AppProvider extends ChangeNotifier {
  AppProvider() {
    _db = seedDemoDB();
  }

  late DemoDB _db;
  final SupabaseService _supabase = SupabaseService();

  AppUser? user;
  bool loading = false;
  bool restoring = true;
  String? error;
  bool get isDemo => !AppConfig.isSupabaseConfigured;
  bool get isLoggedIn => user != null;

  // بيانات وضع Supabase (تُملأ عند تسجيل الدخول)
  List<Student> sbStudents = [];
  List<AttendanceRecord> sbAttendance = [];
  List<WeeklyExam> sbExams = [];
  List<ExamGrade> sbGrades = [];
  List<SessionEvaluation> sbEvaluations = [];
  List<Homework> sbHomework = [];
  List<Material> sbMaterials = [];
  List<Announcement> sbAnnouncements = [];
  List<Parent> sbParents = [];

  // ---------- الجلسة ----------

  Future<void> restoreSession() async {
    final saved = await SessionStore.load();
    if (saved != null) {
      final code = saved['code'] ?? '';
      final role = roleFromString(saved['role']);
      // في وضع العرض نتحقق من الكود التجريبي؛ في Supabase نعيد الدخول بالكود
      final ok = await _loginWithCode(code, silent: true);
      if (!ok) {
        user = AppUser(
          id: saved['userId'] ?? 'unknown',
          name: saved['name'] ?? 'مستخدم MR-BODY',
          role: role,
          gradeLevel: saved['gradeLevel'],
        );
        if (isDemo) {
          final demoUser = _demoUserForCode(code);
          if (demoUser != null) user = demoUser;
        }
      }
    }
    restoring = false;
    notifyListeners();
  }

  Future<bool> login(String code) async {
    error = null;
    loading = true;
    notifyListeners();
    final ok = await _loginWithCode(code.trim().toUpperCase());
    loading = false;
    if (!ok) {
      error = 'الكود غير صحيح أو تم إيقافه — تواصل مع مستر بودي';
    }
    notifyListeners();
    return ok;
  }

  Future<bool> _loginWithCode(String code, {bool silent = false}) async {
    if (isDemo) {
      final demoUser = _demoUserForCode(code);
      if (demoUser == null) return false;
      user = demoUser;
      await SessionStore.save(
        code: code,
        userId: demoUser.id,
        role: demoUser.role.name,
        name: demoUser.name,
        gradeLevel: demoUser.gradeLevel,
      );
      return true;
    }

    final result = await _supabase.loginByCode(code);
    if (result == null) return false;
    user = result.user;
    await SessionStore.save(
      code: code,
      userId: result.user.id,
      role: result.user.role.name,
      name: result.user.name,
      gradeLevel: result.user.gradeLevel,
    );
    await _loadSupabaseData();
    return true;
  }

  AppUser? _demoUserForCode(String code) {
    final clean = code.trim().toUpperCase();
    for (final entry in _db.codes) {
      if (entry.code.toUpperCase() == clean && entry.isActive) {
        if (entry.role == Role.student && entry.studentId != null) {
          return _db.users.firstWhere((u) => u.id == entry.studentId);
        }
        if (entry.role == Role.parent && entry.studentId != null) {
          return _db.users.firstWhere(
            (u) => u.role == Role.parent && _db.parents.any((p) => p.id == u.id && p.studentIds.contains(entry.studentId)),
          );
        }
        return _db.users.firstWhere((u) => u.role == entry.role);
      }
    }
    return null;
  }

  Future<void> logout() async {
    user = null;
    error = null;
    await SessionStore.clear();
    notifyListeners();
  }

  Future<void> _loadSupabaseData() async {
    try {
      sbStudents = await _supabase.getStudents();
      sbAttendance = await _supabase.getAttendance();
      sbExams = await _supabase.getExams();
      sbGrades = await _supabase.getGrades();
      sbHomework = await _supabase.getHomework();
      sbMaterials = await _supabase.getMaterials();
      sbAnnouncements = await _supabase.getAnnouncements();
      sbParents = await _supabase.getParents();
      if (user?.role == Role.student) {
        sbEvaluations = await _supabase.getEvaluations(user!.id);
      }
    } catch (_) {
      // تُترك القوائم فارغة عند تعذر الاتصال — الواجهة تعرض حالة فارغة
    }
    notifyListeners();
  }

  Future<void> refresh() async {
    if (!isDemo) await _loadSupabaseData();
    notifyListeners();
  }

  // ---------- القراءة (موحّدة بين الوضعين) ----------

  List<Student> get students {
    final list = isDemo ? _db.students : sbStudents;
    final sorted = [...list]..sort((a, b) => b.points.compareTo(a.points));
    return sorted;
  }

  Student? studentById(String id) {
    final list = isDemo ? _db.students : sbStudents;
    for (final s in list) {
      if (s.id == id) return s;
    }
    return null;
  }

  List<AttendanceRecord> attendanceFor(String studentId) {
    final list = isDemo ? _db.attendance : sbAttendance;
    final filtered = list.where((a) => a.studentId == studentId).toList()
      ..sort((a, b) => b.date.compareTo(a.date));
    return filtered;
  }

  List<ExamGrade> gradesFor(String studentId) {
    final list = isDemo ? _db.grades : sbGrades;
    return list.where((g) => g.studentId == studentId).toList();
  }

  List<SessionEvaluation> evaluationsFor(String studentId) {
    final list = isDemo ? _db.evaluations : sbEvaluations;
    return list.where((e) => e.studentId == studentId).toList();
  }

  List<Homework> homeworkFor(String studentId) {
    final list = isDemo ? _db.homework : sbHomework;
    return list.where((h) => h.studentId == studentId).toList();
  }

  List<Homework> get allHomework => isDemo ? _db.homework : sbHomework;
  List<WeeklyExam> get exams => isDemo ? _db.exams : sbExams;
  List<Material> get materials => isDemo ? _db.materials : sbMaterials;
  List<Announcement> get announcements => isDemo ? _db.announcements : sbAnnouncements;
  List<AccessCode> get codes => isDemo ? _db.codes : const [];

  List<Announcement> announcementsFor(Role role) {
    return announcements.where((a) => a.targetRole == null || a.targetRole == role).toList();
  }

  Parent? parentById(String id) {
    final list = isDemo ? _db.parents : sbParents;
    for (final p in list) {
      if (p.id == id) return p;
    }
    return null;
  }

  // ملخص الطالب — نفس حسابات الويب getSummary
  StudentSummary summaryFor(String studentId) {
    final student = studentById(studentId);
    final attendance = attendanceFor(studentId);
    final grades = gradesFor(studentId);
    final evaluations = evaluationsFor(studentId);
    final homework = homeworkFor(studentId);

    final present = attendance
        .where((a) => a.status == AttendanceStatus.present || a.status == AttendanceStatus.late)
        .length;
    final absent = attendance.where((a) => a.status == AttendanceStatus.absent).length;
    final pcts = grades.map((g) => g.percent).toList();
    final avgGrade = pcts.isEmpty ? 0.0 : pcts.reduce((a, b) => a + b) / pcts.length;
    final behaviorAvg = evaluations.isEmpty
        ? 0.0
        : evaluations.map((e) => e.behavior).reduce((a, b) => a + b) / evaluations.length;

    return StudentSummary(
      studentName: student?.name ?? 'طالب',
      points: student?.points ?? 0,
      attendanceRate: attendance.isEmpty ? 0 : (present / attendance.length) * 100,
      sessionsCount: attendance.length,
      presentCount: present,
      absentCount: absent,
      reviewedHomework: homework.where((h) => h.status == HomeworkStatus.reviewed).length,
      pendingHomework: homework
          .where((h) => h.status == HomeworkStatus.pending || h.status == HomeworkStatus.late)
          .length,
      averageGrade: avgGrade,
      lastGrade: pcts.isEmpty ? null : pcts.last,
      behaviorAvg: behaviorAvg,
    );
  }

  // ---------- الكتابة ----------

  Future<void> reviewHomework(String id, {double? score, String? feedback}) async {
    if (isDemo) {
      final i = _db.homework.indexWhere((h) => h.id == id);
      if (i >= 0) {
        // Zero-Bloat: تُحذف الصورة نهائياً بعد المراجعة
        _db.homework[i] = _db.homework[i].copyWith(
          status: HomeworkStatus.reviewed,
          clearImage: true,
          reviewedAt: DateTime.now().toIso8601String(),
          score: score,
          feedback: feedback,
        );
        // نقاط تلقائية: واجب مراجع +10
        final hw = _db.homework[i];
        final si = _db.students.indexWhere((s) => s.id == hw.studentId);
        if (si >= 0) {
          _db.students[si] = _db.students[si].copyWith(points: _db.students[si].points + 10);
        }
      }
    } else {
      await _supabase.reviewHomework(id, score: score, feedback: feedback);
      await _loadSupabaseData();
    }
    notifyListeners();
  }

  Future<void> submitHomework(String id, {String? imagePath}) async {
    if (isDemo) {
      final i = _db.homework.indexWhere((h) => h.id == id);
      if (i >= 0) {
        _db.homework[i] = _db.homework[i].copyWith(
          status: HomeworkStatus.submitted,
          imagePath: imagePath,
          submittedAt: DateTime.now().toIso8601String(),
        );
      }
    } else {
      await _supabase.submitHomework(id);
      await _loadSupabaseData();
    }
    notifyListeners();
  }

  Future<void> setGrade(String examId, String studentId, double score) async {
    if (isDemo) {
      final i = _db.grades.indexWhere((g) => g.examId == examId && g.studentId == studentId);
      if (i >= 0) {
        _db.grades[i] = _db.grades[i].copyWith(score: score);
      } else {
        _db.grades.add(ExamGrade(
          id: 'grade-${DateTime.now().millisecondsSinceEpoch}',
          examId: examId,
          studentId: studentId,
          score: score,
          maxScore: 100,
        ));
      }
    } else {
      await _supabase.setGrade(examId, studentId, score);
      await _loadSupabaseData();
    }
    notifyListeners();
  }

  Future<void> setAttendance(String studentId, String date, AttendanceStatus status) async {
    if (isDemo) {
      final i = _db.attendance.indexWhere((a) => a.studentId == studentId && a.date == date);
      if (i >= 0) {
        _db.attendance[i] = _db.attendance[i].copyWith(status: status);
      } else {
        _db.attendance.add(AttendanceRecord(
          id: 'att-${DateTime.now().millisecondsSinceEpoch}',
          studentId: studentId,
          date: date,
          status: status,
        ));
      }
      // نقاط الحضور: حاضر +2
      if (status == AttendanceStatus.present) {
        final si = _db.students.indexWhere((s) => s.id == studentId);
        if (si >= 0) {
          _db.students[si] = _db.students[si].copyWith(points: _db.students[si].points + 2);
        }
      }
    } else {
      await _supabase.setAttendance(studentId, date, status);
      await _loadSupabaseData();
    }
    notifyListeners();
  }

  Future<void> addAnnouncement({required String title, required String body, required bool urgent, Role? targetRole}) async {
    if (isDemo) {
      _db.announcements.insert(
        0,
        Announcement(
          id: 'ann-${DateTime.now().millisecondsSinceEpoch}',
          title: title,
          body: body,
          urgent: urgent,
          targetRole: targetRole,
          createdAt: DateTime.now().toIso8601String(),
        ),
      );
    } else {
      await _supabase.addAnnouncement(title: title, body: body, urgent: urgent, targetRole: targetRole);
      await _loadSupabaseData();
    }
    notifyListeners();
  }

  Future<void> addMaterial({required String title, required String gradeLevel, required MaterialCategory category, int? weekNumber}) async {
    if (isDemo) {
      _db.materials.insert(
        0,
        Material(
          id: 'mat-${DateTime.now().millisecondsSinceEpoch}',
          title: title,
          gradeLevel: gradeLevel,
          weekNumber: weekNumber,
          category: category,
          filePath: '/demo/mrbody-booklet.pdf',
          fileSize: 0,
          createdAt: DateTime.now().toIso8601String(),
        ),
      );
    }
    notifyListeners();
  }

  Future<String?> generateCode(Role role, {String? studentId}) async {
    if (!isDemo) return null; // الأكواد تُنشأ من لوحة الويب في وضع Supabase
    final code = generateAccessCode(role);
    _db.codes.insert(
      0,
      AccessCode(
        id: 'code-${DateTime.now().millisecondsSinceEpoch}',
        code: code,
        role: role,
        studentId: studentId,
        isActive: true,
        createdAt: DateTime.now().toIso8601String(),
      ),
    );
    notifyListeners();
    return code;
  }
}
