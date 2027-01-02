// MR-BODY — بيانات تجريبية واقعية لوضع العرض (Demo Mode)
// تُستخدم عند غياب Supabase لمعاينة المنصة كاملة بدون أي إعداد.

import type {
  AccessCode,
  Announcement,
  AttendanceRecord,
  ExamGrade,
  ExternalLink,
  HossasiConfig,
  Homework,
  Material,
  Parent,
  ReminderSettings,
  SessionEvaluation,
  Student,
  User,
  WeeklyExam,
} from "./types";

export interface DemoDB {
  users: User[];
  students: Student[];
  parents: Parent[];
  attendance: AttendanceRecord[];
  exams: WeeklyExam[];
  grades: ExamGrade[];
  evaluations: SessionEvaluation[];
  homework: Homework[];
  materials: Material[];
  announcements: Announcement[];
  codes: AccessCode[];
  reminderSettings: ReminderSettings;
  externalLinks: ExternalLink[];
  hossasi: HossasiConfig;
}

// مولّد أرقام حتمي حتى تبدو البيانات ثابتة بين التشغيلات
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export function seedDemoDB(): DemoDB {
  const rnd = seededRandom(20261231);

  const admin: User = { id: "admin-1", name: "إدارة MR-BODY", role: "admin", phone: "01000000001" };
  const teacher: User = { id: "teacher-1", name: "مستر بودي", role: "teacher", phone: "01000000000" };

  const students: Student[] = [
    { id: "student-1", name: "يوسف أحمد", gradeLevel: "الثالث الإعدادي", className: "مجموعة مستر بودي", points: 320, phone: "01011111111" },
    { id: "student-2", name: "مريم خالد", gradeLevel: "الثالث الإعدادي", className: "مجموعة مستر بودي", points: 285, phone: "01022222222" },
    { id: "student-3", name: "عمر سامي", gradeLevel: "الثالث الإعدادي", className: "مجموعة مستر بودي", points: 260, phone: "01033333333" },
    { id: "student-4", name: "سارة محمود", gradeLevel: "الثالث الإعدادي", className: "مجموعة مستر بودي", points: 240, phone: "01044444444" },
    { id: "student-5", name: "كريم عادل", gradeLevel: "الثاني الإعدادي", className: "مجموعة مستر بودي", points: 210, phone: "01055555555" },
    { id: "student-6", name: "نورهان وليد", gradeLevel: "الثالث الإعدادي", className: "مجموعة مستر بودي", points: 195, phone: "01066666666" },
    { id: "student-7", name: "زياد طارق", gradeLevel: "الأول الثانوي", className: "مجموعة مستر بودي", points: 180, phone: "01077777777" },
    { id: "student-8", name: "حبيبة عمرو", gradeLevel: "الثالث الإعدادي", className: "مجموعة مستر بودي", points: 150, phone: "01088888888" },
  ];

  const users: User[] = [
    admin,
    teacher,
    ...students.map((s) => ({ id: s.id, name: s.name, role: "student" as const, gradeLevel: s.gradeLevel })),
    { id: "parent-1", name: "أحمد يوسف", role: "parent" as const, phone: "01011111111" },
    { id: "parent-2", name: "خالد مريم", role: "parent" as const, phone: "01022222222" },
  ];

  const parents: Parent[] = [
    {
      id: "parent-1",
      name: "أحمد يوسف",
      phone: "01011111111",
      whatsapp: "201011111111",
      studentIds: ["student-1"],
      permissions: { grades: true, attendance: true, behavior: true, homework: true, materials: true, summary_whatsapp: true },
    },
    {
      id: "parent-2",
      name: "خالد مريم",
      phone: "01022222222",
      whatsapp: "201022222222",
      studentIds: ["student-2"],
      permissions: { grades: true, attendance: true, behavior: false, homework: true, materials: true, summary_whatsapp: true },
    },
  ];

  // الحضور: آخر 8 أسابيع، حصتان أسبوعياً (الأحد والخميس)
  const attendance: AttendanceRecord[] = [];
  let attId = 1;
  for (let week = 8; week >= 1; week--) {
    for (const dayOffset of [week * 7 - 4, week * 7 - 1]) {
      const date = isoDaysAgo(dayOffset);
      for (const st of students) {
        const r = rnd();
        const status = r > 0.92 ? "absent" : r > 0.85 ? "late" : r > 0.83 ? "excused" : "present";
        attendance.push({
          id: `att-${attId++}`,
          studentId: st.id,
          date,
          status,
          source: rnd() > 0.5 ? "hossasi" : "manual",
        });
      }
    }
  }

  // الامتحانات الأسبوعية: 6 أسابيع
  const exams: WeeklyExam[] = [];
  const grades: ExamGrade[] = [];
  let gradeId = 1;
  const examTitles = ["التركيب الذري", "الجدول الدوري", "الروابط الكيميائية", "التفاعلات الكيميائية", "الأحماض والقواعد", "الكهربية"];
  for (let i = 0; i < 6; i++) {
    const examId = `exam-${i + 1}`;
    exams.push({
      id: examId,
      title: `امتحان الأسبوع ${i + 1}: ${examTitles[i]}`,
      date: isoDaysAgo((6 - i) * 7 - 2),
      gradeLevel: "الثالث الإعدادي",
      weekNumber: i + 1,
    });
    for (const st of students) {
      const base = 55 + (st.points / 320) * 40;
      const score = Math.max(20, Math.min(100, Math.round(base + (rnd() - 0.5) * 22)));
      grades.push({ id: `grade-${gradeId++}`, examId, studentId: st.id, score, maxScore: 100 });
    }
  }

  // تقييمات الحصة: آخر 6 حصص
  const evaluations: SessionEvaluation[] = [];
  let evalId = 1;
  for (let i = 6; i >= 1; i--) {
    const date = isoDaysAgo(i * 7 - 1);
    for (const st of students) {
      const skill = 2.5 + (st.points / 320) * 2.5;
      evaluations.push({
        id: `eval-${evalId++}`,
        studentId: st.id,
        date,
        participation: Math.max(1, Math.min(5, Math.round(skill + (rnd() - 0.5) * 2))),
        focus: Math.max(1, Math.min(5, Math.round(skill + (rnd() - 0.5) * 2))),
        behavior: Math.max(1, Math.min(5, Math.round(skill + (rnd() - 0.5) * 1.5))),
      });
    }
  }

  const homework: Homework[] = [
    {
      id: "hw-1",
      studentId: "student-1",
      title: "واجب التركيب الذري — تدريبات 1 إلى 12",
      gradeLevel: "الثالث الإعدادي",
      dueDate: isoDaysAgo(0),
      status: "submitted",
      imagePath: "/demo/sample-homework.jpg",
      imageBytes: 88 * 1024,
      originalBytes: 412 * 1024,
      submittedAt: new Date().toISOString(),
    },
    {
      id: "hw-2",
      studentId: "student-2",
      title: "واجب التركيب الذري — تدريبات 1 إلى 12",
      gradeLevel: "الثالث الإعدادي",
      dueDate: isoDaysAgo(2),
      status: "late",
    },
    {
      id: "hw-3",
      studentId: "student-3",
      title: "واجب الجدول الدوري",
      gradeLevel: "الثالث الإعدادي",
      dueDate: isoDaysAgo(5),
      status: "reviewed",
      submittedAt: isoDaysAgo(5),
      reviewedAt: isoDaysAgo(4),
      score: 18,
      feedback: "حل ممتاز، راجع سؤال التوزيع الإلكتروني مرة أخرى.",
    },
    {
      id: "hw-4",
      studentId: "student-4",
      title: "واجب الروابط الكيميائية",
      gradeLevel: "الثالث الإعدادي",
      dueDate: isoDaysAgo(1),
      status: "pending",
    },
    {
      id: "hw-5",
      studentId: "student-5",
      title: "واجب الكهربية — مسائل التيار",
      gradeLevel: "الثاني الإعدادي",
      dueDate: isoDaysAgo(0),
      status: "submitted",
      imagePath: "/demo/sample-homework.jpg",
      imageBytes: 88 * 1024,
      originalBytes: 390 * 1024,
      submittedAt: new Date().toISOString(),
    },
    {
      id: "hw-6",
      studentId: "student-6",
      title: "واجب الأحماض والقواعد",
      gradeLevel: "الثالث الإعدادي",
      dueDate: isoDaysAgo(9),
      status: "reviewed",
      submittedAt: isoDaysAgo(9),
      reviewedAt: isoDaysAgo(8),
      score: 20,
      feedback: "عاش يا بطلة! إجابة نموذجية.",
    },
  ];

  const materials: Material[] = [
    {
      id: "mat-1",
      title: "ملزمة الأسبوع 12 — التركيب الذري والجدول الدوري",
      gradeLevel: "الثالث الإعدادي",
      weekNumber: 12,
      category: "booklet",
      filePath: "/demo/mrbody-booklet.pdf",
      fileSize: 89 * 1024,
      createdAt: isoDaysAgo(3),
    },
    {
      id: "mat-2",
      title: "بوستر قوانين الكهربية — مراجعة سريعة",
      gradeLevel: "الثاني الإعدادي",
      weekNumber: 12,
      category: "poster",
      filePath: "/demo/mrbody-poster.pdf",
      fileSize: 59 * 1024,
      createdAt: isoDaysAgo(2),
    },
    {
      id: "mat-3",
      title: "ملخص الروابط الكيميائية في صفحة واحدة",
      gradeLevel: "الثالث الإعدادي",
      weekNumber: 11,
      category: "summary",
      filePath: "/demo/mrbody-booklet.pdf",
      fileSize: 89 * 1024,
      createdAt: isoDaysAgo(10),
    },
  ];

  const announcements: Announcement[] = [
    {
      id: "ann-1",
      title: "تذكير: امتحان الأسبوع القادم يوم الجمعة",
      body: "امتحان الأسبوع القادم في التركيب الذري. جهزوا الملازم وحلّوا الواجبات قبل الموعد.",
      urgent: true,
      targetRole: null,
      createdAt: isoDaysAgo(1),
    },
    {
      id: "ann-2",
      title: "تعديل موعد حصة الخميس",
      body: "حصة الخميس القادمة ستكون الساعة 5:30 مساءً بدلاً من 5:00. الحضور مهم جداً.",
      urgent: false,
      targetRole: "student",
      createdAt: isoDaysAgo(2),
    },
  ];

  const codes: AccessCode[] = [
    { id: "code-admin", code: "999999", hint: "9999", role: "admin", isActive: true, createdAt: isoDaysAgo(30) },
    { id: "code-1", code: "MRB-T-000001", hint: "0001", role: "teacher", isActive: true, createdAt: isoDaysAgo(30) },
    { id: "code-2", code: "MRB-ST-000001", hint: "0001", role: "student", studentId: "student-1", isActive: true, createdAt: isoDaysAgo(30) },
    { id: "code-3", code: "MRB-ST-000002", hint: "0002", role: "student", studentId: "student-2", isActive: true, createdAt: isoDaysAgo(30) },
    { id: "code-4", code: "MRB-P-000001", hint: "0001", role: "parent", studentId: "student-1", permissions: parents[0].permissions, isActive: true, createdAt: isoDaysAgo(30) },
    { id: "code-5", code: "MRB-P-000002", hint: "0002", role: "parent", studentId: "student-2", permissions: parents[1].permissions, isActive: true, createdAt: isoDaysAgo(30) },
  ];

  const reminderSettings: ReminderSettings = {
    examWeekday: 5, // الجمعة
    examTime: "17:00",
    teacherEnabled: true,
    studentEnabled: true,
    parentEnabled: true,
  };

  return {
    users,
    students,
    parents,
    attendance,
    exams,
    grades,
    evaluations,
    homework,
    materials,
    announcements,
    codes,
    reminderSettings,
    externalLinks: [],
    hossasi: { enabled: false },
  };
}
