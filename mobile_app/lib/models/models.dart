// MR-BODY — النماذج (مطابقة لأنواع موقع الويب في src/lib/types.ts)

enum Role { admin, teacher, student, parent }

extension RoleX on Role {
  String get label {
    switch (this) {
      case Role.admin:
        return 'الإدارة (كل الصلاحيات)';
      case Role.teacher:
        return 'المدرس';
      case Role.student:
        return 'الطالب';
      case Role.parent:
        return 'ولي الأمر';
    }
  }

  bool get isStaff => this == Role.admin || this == Role.teacher;
}

Role roleFromString(String? raw) {
  switch (raw) {
    case 'admin':
      return Role.admin;
    case 'teacher':
      return Role.teacher;
    case 'parent':
      return Role.parent;
    default:
      return Role.student;
  }
}

// يحدد الدور من بادئة الكود — نفس منطق الويب detectRoleFromCode
Role? detectRoleFromCode(String code) {
  final c = code.trim().toUpperCase();
  if (c == '999999' || c.startsWith('MRB-A')) return Role.admin;
  if (c.startsWith('MRB-T')) return Role.teacher;
  if (c.startsWith('MRB-ST')) return Role.student;
  if (c.startsWith('MRB-P')) return Role.parent;
  return null;
}

enum AttendanceStatus { present, absent, late, excused }

extension AttendanceStatusX on AttendanceStatus {
  String get label {
    switch (this) {
      case AttendanceStatus.present:
        return 'حاضر';
      case AttendanceStatus.absent:
        return 'غائب';
      case AttendanceStatus.late:
        return 'متأخر';
      case AttendanceStatus.excused:
        return 'غائب بعذر';
    }
  }
}

AttendanceStatus attendanceFromString(String? raw) {
  switch (raw) {
    case 'absent':
      return AttendanceStatus.absent;
    case 'late':
      return AttendanceStatus.late;
    case 'excused':
      return AttendanceStatus.excused;
    default:
      return AttendanceStatus.present;
  }
}

enum HomeworkStatus { pending, submitted, reviewed, late }

extension HomeworkStatusX on HomeworkStatus {
  String get label {
    switch (this) {
      case HomeworkStatus.pending:
        return 'لم يُسلّم بعد';
      case HomeworkStatus.submitted:
        return 'تم التسليم — بانتظار المراجعة';
      case HomeworkStatus.reviewed:
        return 'تم تسليم ومراجعة الواجب';
      case HomeworkStatus.late:
        return 'متأخر — لم يُسلّم';
    }
  }
}

HomeworkStatus homeworkFromString(String? raw) {
  switch (raw) {
    case 'submitted':
      return HomeworkStatus.submitted;
    case 'reviewed':
      return HomeworkStatus.reviewed;
    case 'late':
      return HomeworkStatus.late;
    default:
      return HomeworkStatus.pending;
  }
}

enum MaterialCategory { booklet, poster, summary, exam }

extension MaterialCategoryX on MaterialCategory {
  String get label {
    switch (this) {
      case MaterialCategory.booklet:
        return 'ملزمة';
      case MaterialCategory.poster:
        return 'بوستر قوانين';
      case MaterialCategory.summary:
        return 'ملخص';
      case MaterialCategory.exam:
        return 'امتحان';
    }
  }
}

MaterialCategory materialFromString(String? raw) {
  switch (raw) {
    case 'poster':
      return MaterialCategory.poster;
    case 'summary':
      return MaterialCategory.summary;
    case 'exam':
      return MaterialCategory.exam;
    default:
      return MaterialCategory.booklet;
  }
}

class AppUser {
  final String id;
  final String name;
  final Role role;
  final String? phone;
  final String? gradeLevel;

  const AppUser({
    required this.id,
    required this.name,
    required this.role,
    this.phone,
    this.gradeLevel,
  });
}

class Student {
  final String id;
  final String name;
  final String gradeLevel;
  final String className;
  final int points;
  final String? phone;

  const Student({
    required this.id,
    required this.name,
    required this.gradeLevel,
    required this.className,
    required this.points,
    this.phone,
  });

  Student copyWith({int? points}) => Student(
        id: id,
        name: name,
        gradeLevel: gradeLevel,
        className: className,
        points: points ?? this.points,
        phone: phone,
      );
}

class Parent {
  final String id;
  final String name;
  final String? phone;
  final String? whatsapp;
  final List<String> studentIds;
  final Map<String, bool> permissions;

  const Parent({
    required this.id,
    required this.name,
    this.phone,
    this.whatsapp,
    required this.studentIds,
    required this.permissions,
  });

  bool can(String key) => permissions[key] ?? true;
}

class AttendanceRecord {
  final String id;
  final String studentId;
  final String date; // YYYY-MM-DD
  final AttendanceStatus status;
  final String? notes;
  final String source;

  const AttendanceRecord({
    required this.id,
    required this.studentId,
    required this.date,
    required this.status,
    this.notes,
    this.source = 'manual',
  });

  AttendanceRecord copyWith({AttendanceStatus? status}) => AttendanceRecord(
        id: id,
        studentId: studentId,
        date: date,
        status: status ?? this.status,
        notes: notes,
        source: source,
      );
}

class WeeklyExam {
  final String id;
  final String title;
  final String date;
  final String gradeLevel;
  final int? weekNumber;

  const WeeklyExam({
    required this.id,
    required this.title,
    required this.date,
    required this.gradeLevel,
    this.weekNumber,
  });
}

class ExamGrade {
  final String id;
  final String examId;
  final String studentId;
  final double score;
  final double maxScore;
  final String? notes;

  const ExamGrade({
    required this.id,
    required this.examId,
    required this.studentId,
    required this.score,
    required this.maxScore,
    this.notes,
  });

  double get percent => maxScore == 0 ? 0.0 : (score / maxScore) * 100;

  ExamGrade copyWith({double? score}) => ExamGrade(
        id: id,
        examId: examId,
        studentId: studentId,
        score: score ?? this.score,
        maxScore: maxScore,
        notes: notes,
      );
}

class SessionEvaluation {
  final String id;
  final String studentId;
  final String date;
  final int participation; // 1-5
  final int focus; // 1-5
  final int behavior; // 1-5
  final String? comment;

  const SessionEvaluation({
    required this.id,
    required this.studentId,
    required this.date,
    required this.participation,
    required this.focus,
    required this.behavior,
    this.comment,
  });
}

class Homework {
  final String id;
  final String studentId;
  final String title;
  final String gradeLevel;
  final String dueDate;
  final HomeworkStatus status;
  final String? imagePath;
  final int? imageBytes;
  final int? originalBytes;
  final String? submittedAt;
  final String? reviewedAt;
  final double? score;
  final String? feedback;

  const Homework({
    required this.id,
    required this.studentId,
    required this.title,
    required this.gradeLevel,
    required this.dueDate,
    required this.status,
    this.imagePath,
    this.imageBytes,
    this.originalBytes,
    this.submittedAt,
    this.reviewedAt,
    this.score,
    this.feedback,
  });

  Homework copyWith({
    HomeworkStatus? status,
    String? imagePath,
    bool clearImage = false,
    String? submittedAt,
    String? reviewedAt,
    double? score,
    String? feedback,
  }) =>
      Homework(
        id: id,
        studentId: studentId,
        title: title,
        gradeLevel: gradeLevel,
        dueDate: dueDate,
        status: status ?? this.status,
        imagePath: clearImage ? null : (imagePath ?? this.imagePath),
        imageBytes: clearImage ? null : imageBytes,
        originalBytes: originalBytes,
        submittedAt: submittedAt ?? this.submittedAt,
        reviewedAt: reviewedAt ?? this.reviewedAt,
        score: score ?? this.score,
        feedback: feedback ?? this.feedback,
      );
}

class Material {
  final String id;
  final String title;
  final String gradeLevel;
  final int? weekNumber;
  final MaterialCategory category;
  final String filePath;
  final int? fileSize;
  final String createdAt;

  const Material({
    required this.id,
    required this.title,
    required this.gradeLevel,
    this.weekNumber,
    required this.category,
    required this.filePath,
    this.fileSize,
    required this.createdAt,
  });
}

class Announcement {
  final String id;
  final String title;
  final String body;
  final bool urgent;
  final Role? targetRole; // null = الجميع
  final String createdAt;

  const Announcement({
    required this.id,
    required this.title,
    required this.body,
    required this.urgent,
    this.targetRole,
    required this.createdAt,
  });
}

class AccessCode {
  final String id;
  final String code; // يظهر فقط في وضع العرض المحلي
  final Role role;
  final String? studentId;
  final bool isActive;
  final String createdAt;

  const AccessCode({
    required this.id,
    required this.code,
    required this.role,
    this.studentId,
    required this.isActive,
    required this.createdAt,
  });
}

// ملخص الطالب — نفس حسابات الويب getSummary
class StudentSummary {
  final String studentName;
  final int points;
  final double attendanceRate; // 0-100
  final int sessionsCount;
  final int presentCount;
  final int absentCount;
  final int reviewedHomework;
  final int pendingHomework;
  final double averageGrade; // 0-100
  final double? lastGrade;
  final double behaviorAvg; // 1-5

  const StudentSummary({
    required this.studentName,
    required this.points,
    required this.attendanceRate,
    required this.sessionsCount,
    required this.presentCount,
    required this.absentCount,
    required this.reviewedHomework,
    required this.pendingHomework,
    required this.averageGrade,
    this.lastGrade,
    required this.behaviorAvg,
  });
}
