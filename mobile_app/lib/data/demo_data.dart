// MR-BODY — بيانات تجريبية واقعية لوضع العرض (مطابقة لـ src/lib/demo-data.ts)
// تُستخدم عند غياب Supabase لمعاينة التطبيق كاملاً بدون أي إعداد.

import '../models/models.dart';

// مولّد أرقام حتمي حتى تبدو البيانات ثابتة بين التشغيلات (نفس LCG في الويب)
class SeededRandom {
  int _s;
  SeededRandom(this._s);
  double next() {
    _s = (_s * 1664525 + 1013904223) % 4294967296;
    return _s / 4294967296;
  }
}

String isoDaysAgo(int days) {
  final d = DateTime.now().subtract(Duration(days: days));
  final m = d.month.toString().padLeft(2, '0');
  final day = d.day.toString().padLeft(2, '0');
  return '${d.year}-$m-$day';
}

class DemoDB {
  final List<AppUser> users;
  final List<Student> students;
  final List<Parent> parents;
  final List<AttendanceRecord> attendance;
  final List<WeeklyExam> exams;
  final List<ExamGrade> grades;
  final List<SessionEvaluation> evaluations;
  final List<Homework> homework;
  final List<Material> materials;
  final List<Announcement> announcements;
  final List<AccessCode> codes;

  DemoDB({
    required this.users,
    required this.students,
    required this.parents,
    required this.attendance,
    required this.exams,
    required this.grades,
    required this.evaluations,
    required this.homework,
    required this.materials,
    required this.announcements,
    required this.codes,
  });
}

DemoDB seedDemoDB() {
  final rnd = SeededRandom(20261231);

  const teacher = AppUser(id: 'teacher-1', name: 'مستر بودي', role: Role.teacher, phone: '01000000000');
  const admin = AppUser(id: 'admin-1', name: 'إدارة MR-BODY', role: Role.admin, phone: '01000000001');

  final students = <Student>[
    const Student(id: 'student-1', name: 'يوسف أحمد', gradeLevel: 'الثالث الإعدادي', className: 'مجموعة مستر بودي', points: 320, phone: '01011111111'),
    const Student(id: 'student-2', name: 'مريم خالد', gradeLevel: 'الثالث الإعدادي', className: 'مجموعة مستر بودي', points: 285, phone: '01022222222'),
    const Student(id: 'student-3', name: 'عمر سامي', gradeLevel: 'الثالث الإعدادي', className: 'مجموعة مستر بودي', points: 260, phone: '01033333333'),
    const Student(id: 'student-4', name: 'سارة محمود', gradeLevel: 'الثالث الإعدادي', className: 'مجموعة مستر بودي', points: 240, phone: '01044444444'),
    const Student(id: 'student-5', name: 'كريم عادل', gradeLevel: 'الثاني الإعدادي', className: 'مجموعة مستر بودي', points: 210, phone: '01055555555'),
    const Student(id: 'student-6', name: 'نورهان وليد', gradeLevel: 'الثالث الإعدادي', className: 'مجموعة مستر بودي', points: 195, phone: '01066666666'),
    const Student(id: 'student-7', name: 'زياد طارق', gradeLevel: 'الأول الثانوي', className: 'مجموعة مستر بودي', points: 180, phone: '01077777777'),
    const Student(id: 'student-8', name: 'حبيبة عمرو', gradeLevel: 'الثالث الإعدادي', className: 'مجموعة مستر بودي', points: 150, phone: '01088888888'),
  ];

  final users = <AppUser>[
    admin,
    teacher,
    ...students.map((s) => AppUser(id: s.id, name: s.name, role: Role.student, gradeLevel: s.gradeLevel)),
    const AppUser(id: 'parent-1', name: 'أحمد يوسف', role: Role.parent, phone: '01011111111'),
    const AppUser(id: 'parent-2', name: 'خالد مريم', role: Role.parent, phone: '01022222222'),
  ];

  final parents = <Parent>[
    const Parent(
      id: 'parent-1',
      name: 'أحمد يوسف',
      phone: '01011111111',
      whatsapp: '201011111111',
      studentIds: ['student-1'],
      permissions: {'grades': true, 'attendance': true, 'behavior': true, 'homework': true, 'materials': true, 'summary_whatsapp': true},
    ),
    const Parent(
      id: 'parent-2',
      name: 'خالد مريم',
      phone: '01022222222',
      whatsapp: '201022222222',
      studentIds: ['student-2'],
      permissions: {'grades': true, 'attendance': true, 'behavior': false, 'homework': true, 'materials': true, 'summary_whatsapp': true},
    ),
  ];

  // الحضور: آخر 8 أسابيع، حصتان أسبوعياً
  final attendance = <AttendanceRecord>[];
  var attId = 1;
  for (var week = 8; week >= 1; week--) {
    for (final dayOffset in [week * 7 - 4, week * 7 - 1]) {
      final date = isoDaysAgo(dayOffset);
      for (final st in students) {
        final r = rnd.next();
        final status = r > 0.92
            ? AttendanceStatus.absent
            : r > 0.85
                ? AttendanceStatus.late
                : r > 0.83
                    ? AttendanceStatus.excused
                    : AttendanceStatus.present;
        attendance.add(AttendanceRecord(
          id: 'att-${attId++}',
          studentId: st.id,
          date: date,
          status: status,
          source: rnd.next() > 0.5 ? 'hossasi' : 'manual',
        ));
      }
    }
  }

  // الامتحانات الأسبوعية: 6 أسابيع
  final exams = <WeeklyExam>[];
  final grades = <ExamGrade>[];
  var gradeId = 1;
  const examTitles = ['التركيب الذري', 'الجدول الدوري', 'الروابط الكيميائية', 'التفاعلات الكيميائية', 'الأحماض والقواعد', 'الكهربية'];
  for (var i = 0; i < 6; i++) {
    final examId = 'exam-${i + 1}';
    exams.add(WeeklyExam(
      id: examId,
      title: 'امتحان الأسبوع ${i + 1}: ${examTitles[i]}',
      date: isoDaysAgo((6 - i) * 7 - 2),
      gradeLevel: 'الثالث الإعدادي',
      weekNumber: i + 1,
    ));
    for (final st in students) {
      final base = 55 + (st.points / 320) * 40;
      final score = (base + (rnd.next() - 0.5) * 22).clamp(20, 100).round().toDouble();
      grades.add(ExamGrade(id: 'grade-${gradeId++}', examId: examId, studentId: st.id, score: score, maxScore: 100));
    }
  }

  // تقييمات الحصة: آخر 6 حصص
  final evaluations = <SessionEvaluation>[];
  var evalId = 1;
  for (var i = 6; i >= 1; i--) {
    final date = isoDaysAgo(i * 7 - 1);
    for (final st in students) {
      final skill = 2.5 + (st.points / 320) * 2.5;
      int v(double x) => x.round().clamp(1, 5).toInt();
      evaluations.add(SessionEvaluation(
        id: 'eval-${evalId++}',
        studentId: st.id,
        date: date,
        participation: v(skill + (rnd.next() - 0.5) * 2),
        focus: v(skill + (rnd.next() - 0.5) * 2),
        behavior: v(skill + (rnd.next() - 0.5) * 1.5),
      ));
    }
  }

  final homework = <Homework>[
    Homework(id: 'hw-1', studentId: 'student-1', title: 'واجب التركيب الذري — تدريبات 1 إلى 12', gradeLevel: 'الثالث الإعدادي', dueDate: isoDaysAgo(0), status: HomeworkStatus.submitted, imagePath: 'demo/sample-homework.jpg', imageBytes: 88 * 1024, originalBytes: 412 * 1024, submittedAt: DateTime.now().toIso8601String()),
    Homework(id: 'hw-2', studentId: 'student-2', title: 'واجب التركيب الذري — تدريبات 1 إلى 12', gradeLevel: 'الثالث الإعدادي', dueDate: isoDaysAgo(2), status: HomeworkStatus.late),
    Homework(id: 'hw-3', studentId: 'student-3', title: 'واجب الجدول الدوري', gradeLevel: 'الثالث الإعدادي', dueDate: isoDaysAgo(5), status: HomeworkStatus.reviewed, submittedAt: isoDaysAgo(5), reviewedAt: isoDaysAgo(4), score: 18, feedback: 'حل ممتاز، راجع سؤال التوزيع الإلكتروني مرة أخرى.'),
    Homework(id: 'hw-4', studentId: 'student-4', title: 'واجب الروابط الكيميائية', gradeLevel: 'الثالث الإعدادي', dueDate: isoDaysAgo(1), status: HomeworkStatus.pending),
    Homework(id: 'hw-5', studentId: 'student-5', title: 'واجب الكهربية — مسائل التيار', gradeLevel: 'الثاني الإعدادي', dueDate: isoDaysAgo(0), status: HomeworkStatus.submitted, imagePath: 'demo/sample-homework.jpg', imageBytes: 88 * 1024, originalBytes: 390 * 1024, submittedAt: DateTime.now().toIso8601String()),
    Homework(id: 'hw-6', studentId: 'student-6', title: 'واجب الأحماض والقواعد', gradeLevel: 'الثالث الإعدادي', dueDate: isoDaysAgo(9), status: HomeworkStatus.reviewed, submittedAt: isoDaysAgo(9), reviewedAt: isoDaysAgo(8), score: 20, feedback: 'عاش يا بطلة! إجابة نموذجية.'),
  ];

  final materials = <Material>[
    Material(id: 'mat-1', title: 'ملزمة الأسبوع 12 — التركيب الذري والجدول الدوري', gradeLevel: 'الثالث الإعدادي', weekNumber: 12, category: MaterialCategory.booklet, filePath: '/demo/mrbody-booklet.pdf', fileSize: 89 * 1024, createdAt: isoDaysAgo(3)),
    Material(id: 'mat-2', title: 'بوستر قوانين الكهربية — مراجعة سريعة', gradeLevel: 'الثاني الإعدادي', weekNumber: 12, category: MaterialCategory.poster, filePath: '/demo/mrbody-poster.pdf', fileSize: 59 * 1024, createdAt: isoDaysAgo(2)),
    Material(id: 'mat-3', title: 'ملخص الروابط الكيميائية في صفحة واحدة', gradeLevel: 'الثالث الإعدادي', weekNumber: 11, category: MaterialCategory.summary, filePath: '/demo/mrbody-booklet.pdf', fileSize: 64 * 1024, createdAt: isoDaysAgo(10)),
  ];

  final announcements = <Announcement>[
    Announcement(id: 'ann-1', title: 'تذكير: امتحان الأسبوع القادم يوم الجمعة', body: 'امتحان الأسبوع القادم في التركيب الذري. جهزوا الملازم وحلّوا الواجبات قبل الموعد.', urgent: true, createdAt: isoDaysAgo(1)),
    Announcement(id: 'ann-2', title: 'تعديل موعد حصة الخميس', body: 'حصة الخميس القادمة ستكون الساعة 5:30 مساءً بدلاً من 5:00. الحضور مهم جداً.', urgent: false, targetRole: Role.student, createdAt: isoDaysAgo(2)),
  ];

  final codes = <AccessCode>[
    AccessCode(id: 'code-admin', code: '999999', role: Role.admin, isActive: true, createdAt: isoDaysAgo(30)),
    AccessCode(id: 'code-1', code: 'MRB-T-000001', role: Role.teacher, isActive: true, createdAt: isoDaysAgo(30)),
    AccessCode(id: 'code-2', code: 'MRB-ST-000001', role: Role.student, studentId: 'student-1', isActive: true, createdAt: isoDaysAgo(30)),
    AccessCode(id: 'code-3', code: 'MRB-ST-000002', role: Role.student, studentId: 'student-2', isActive: true, createdAt: isoDaysAgo(30)),
    AccessCode(id: 'code-4', code: 'MRB-P-000001', role: Role.parent, studentId: 'student-1', isActive: true, createdAt: isoDaysAgo(30)),
    AccessCode(id: 'code-5', code: 'MRB-P-000002', role: Role.parent, studentId: 'student-2', isActive: true, createdAt: isoDaysAgo(30)),
  ];

  return DemoDB(
    users: users,
    students: students,
    parents: parents,
    attendance: attendance,
    exams: exams,
    grades: grades,
    evaluations: evaluations,
    homework: homework,
    materials: materials,
    announcements: announcements,
    codes: codes,
  );
}

// توليد كود دخول بصيغة MRB-T-XXXXXX / MRB-ST-XXXXXX / MRB-P-XXXXXX (نفس الويب)
String generateAccessCode(Role role) {
  final prefix = role == Role.admin
      ? 'MRB-A'
      : role == Role.teacher
          ? 'MRB-T'
          : role == Role.student
              ? 'MRB-ST'
              : 'MRB-P';
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  final rnd = SeededRandom(DateTime.now().millisecondsSinceEpoch % 2147483647);
  var tail = '';
  for (var i = 0; i < 6; i++) {
    tail += chars[(rnd.next() * chars.length).floor()];
  }
  return '$prefix-$tail';
}
