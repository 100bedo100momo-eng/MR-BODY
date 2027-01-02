// MR-BODY — طبقة الوصول للبيانات الموحدة
// تعمل في وضعين: demo (ملف JSON محلي) أو supabase (PostgreSQL حقيقي عبر RLS).
// كل دوال القراءة/الكتابة هنا حتى لا تعتمد الواجهة على مصدر البيانات.

import type {
  AccessCode,
  Announcement,
  AttendanceRecord,
  AttendanceStatus,
  ExamGrade,
  ExternalLink,
  HossasiConfig,
  Homework,
  HomeworkStatus,
  Material,
  MaterialCategory,
  Parent,
  ReminderSettings,
  Role,
  SessionEvaluation,
  Student,
  StudentSummary,
  User,
  WeeklyExam,
} from "./types";
import { isDemoMode, getSupabase, getAdminClient, supabaseUrl } from "./supabase";
import { getSession } from "./session";
import { loadDB, mutateDB, type DBScope, type DemoDB } from "./demo-db";
import { ADMIN_CODE, ADMIN_USER_ID, generateAccessCode, gradePercent, isDemoAccessCode, todayISO, uid } from "./utils";

// البيانات الوهمية حصراً للأكواد التجريبية؛ كل حساب حقيقي يبدأ بقاعدة نظيفة
async function currentScope(): Promise<DBScope> {
  const session = await getSession();
  return session?.demo ? "demo" : "real";
}

async function readDB(): Promise<DemoDB> {
  return loadDB(await currentScope());
}

async function writeDB<T>(fn: (db: DemoDB) => T): Promise<T> {
  return mutateDB(fn, await currentScope());
}

// ---------------------------------------------------------------------------
// القراءة — الطلاب والمستخدمون
// ---------------------------------------------------------------------------

export async function getStudents(): Promise<Student[]> {
  if (isDemoMode()) return (await readDB()).students;
  const { data, error } = await getSupabase()
    .from("students")
    .select("id, grade_level, class_name, points, external_lms_id, profiles!inner(full_name, phone)")
    .order("points", { ascending: false });
  if (error || !data) return [];
  return data.map((r: any) => ({
    id: r.id,
    name: r.profiles?.full_name ?? "طالب",
    gradeLevel: r.grade_level ?? "",
    className: r.class_name ?? "",
    points: r.points ?? 0,
    phone: r.profiles?.phone,
    externalLmsId: r.external_lms_id ?? undefined,
  }));
}

export async function getStudent(id: string): Promise<Student | null> {
  const all = await getStudents();
  return all.find((s) => s.id === id) ?? null;
}

export async function getUser(id: string): Promise<User | null> {
  if (isDemoMode()) return (await readDB()).users.find((u) => u.id === id) ?? null;
  const { data } = await getSupabase().from("profiles").select("*").eq("id", id).single();
  if (!data) return null;
  return { id: data.id, name: data.full_name, role: data.role, phone: data.phone, gradeLevel: data.grade_level };
}

export async function getParent(id: string): Promise<Parent | null> {
  if (isDemoMode()) return (await readDB()).parents.find((p) => p.id === id) ?? null;
  const sb = getSupabase();
  const { data: parent } = await sb.from("parents").select("*").eq("id", id).single();
  if (!parent) return null;
  const { data: links } = await sb.from("parent_students").select("student_id").eq("parent_id", id);
  return {
    id: parent.id,
    name: parent.profiles?.full_name ?? "ولي أمر",
    phone: parent.profiles?.phone,
    whatsapp: parent.whatsapp_number,
    studentIds: (links ?? []).map((l: any) => l.student_id),
    permissions: parent.permissions ?? {},
  };
}

// ---------------------------------------------------------------------------
// القراءة — الحضور والدرجات والتقييمات
// ---------------------------------------------------------------------------

export async function getAttendance(studentId?: string): Promise<AttendanceRecord[]> {
  if (isDemoMode()) {
    const db = await readDB();
    return db.attendance
      .filter((a) => !studentId || a.studentId === studentId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }
  let q = getSupabase().from("attendance").select("*").order("session_date", { ascending: false });
  if (studentId) q = q.eq("student_id", studentId);
  const { data } = await q;
  return (data ?? []).map((r: any) => ({
    id: r.id,
    studentId: r.student_id,
    date: r.session_date,
    status: r.status,
    notes: r.notes ?? undefined,
    source: r.source ?? "manual",
  }));
}

export async function getExams(): Promise<WeeklyExam[]> {
  if (isDemoMode()) return [...(await readDB()).exams].sort((a, b) => a.date.localeCompare(b.date));
  const { data } = await getSupabase().from("weekly_exams").select("*").order("exam_date");
  return (data ?? []).map((r: any) => ({
    id: r.id,
    title: r.title,
    date: r.exam_date,
    gradeLevel: r.grade_level,
    weekNumber: r.week_number ?? undefined,
  }));
}

export async function getGrades(studentId?: string): Promise<ExamGrade[]> {
  if (isDemoMode()) {
    const db = await readDB();
    return db.grades.filter((g) => !studentId || g.studentId === studentId);
  }
  let q = getSupabase().from("exam_grades").select("*");
  if (studentId) q = q.eq("student_id", studentId);
  const { data } = await q;
  return (data ?? []).map((r: any) => ({
    id: r.id,
    examId: r.exam_id,
    studentId: r.student_id,
    score: Number(r.score),
    maxScore: Number(r.max_score),
    notes: r.notes ?? undefined,
  }));
}

export async function getEvaluations(studentId: string): Promise<SessionEvaluation[]> {
  if (isDemoMode()) {
    return (await readDB())
      .evaluations.filter((e) => e.studentId === studentId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }
  const { data } = await getSupabase()
    .from("session_evaluations")
    .select("*")
    .eq("student_id", studentId)
    .order("session_date", { ascending: false });
  return (data ?? []).map((r: any) => ({
    id: r.id,
    studentId: r.student_id,
    date: r.session_date,
    participation: r.participation,
    focus: r.focus,
    behavior: r.behavior,
    comment: r.comment ?? undefined,
  }));
}

// ---------------------------------------------------------------------------
// القراءة — الواجبات والملازم والإعلانات
// ---------------------------------------------------------------------------

export async function getHomework(studentId?: string): Promise<Homework[]> {
  if (isDemoMode()) {
    return (await readDB())
      .homework.filter((h) => !studentId || h.studentId === studentId)
      .sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  }
  let q = getSupabase().from("homework").select("*").order("due_date", { ascending: false });
  if (studentId) q = q.eq("student_id", studentId);
  const { data } = await q;
  return (data ?? []).map((r: any) => ({
    id: r.id,
    studentId: r.student_id,
    title: r.title,
    gradeLevel: r.grade_level,
    dueDate: r.due_date,
    status: r.status,
    imagePath: r.image_path ?? null,
    imageBytes: r.image_bytes ?? null,
    originalBytes: r.original_bytes ?? null,
    submittedAt: r.submitted_at ?? null,
    reviewedAt: r.reviewed_at ?? null,
    score: r.score != null ? Number(r.score) : null,
    feedback: r.feedback ?? null,
  }));
}

export async function getMaterials(gradeLevel?: string): Promise<Material[]> {
  if (isDemoMode()) {
    return (await readDB())
      .materials.filter((m) => !gradeLevel || m.gradeLevel === gradeLevel)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  let q = getSupabase().from("materials").select("*").order("created_at", { ascending: false });
  if (gradeLevel) q = q.eq("grade_level", gradeLevel);
  const { data } = await q;
  return (data ?? []).map((r: any) => ({
    id: r.id,
    title: r.title,
    gradeLevel: r.grade_level,
    weekNumber: r.week_number ?? undefined,
    category: r.category,
    filePath: r.file_path,
    fileSize: r.file_size ?? undefined,
    createdAt: r.created_at,
  }));
}

export async function getAnnouncements(role?: Role): Promise<Announcement[]> {
  if (isDemoMode()) {
    return (await readDB())
      .announcements.filter((a) => !role || !a.targetRole || a.targetRole === role)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const { data } = await getSupabase().from("announcements").select("*").order("created_at", { ascending: false });
  return (data ?? [])
    .filter((r: any) => !role || !r.target_role || r.target_role === role)
    .map((r: any) => ({
      id: r.id,
      title: r.title,
      body: r.body,
      urgent: r.is_urgent,
      targetRole: r.target_role ?? null,
      createdAt: r.created_at,
    }));
}

export async function getAccessCodes(): Promise<AccessCode[]> {
  if (isDemoMode()) {
    const scope = await currentScope();
    const codes = [...loadDB(scope).codes];
    if (scope === "real" && !codes.some((c) => c.code === ADMIN_CODE)) {
      codes.unshift({ id: "code-admin", code: ADMIN_CODE, hint: "••••", role: "admin", isActive: true, createdAt: new Date(0).toISOString() });
    }
    return codes.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const { data } = await getAdminClient().from("access_codes").select("*").order("created_at", { ascending: false });
  return (data ?? []).map((r: any) => ({
    id: r.id,
    hint: r.code_hint,
    role: r.role,
    studentId: r.student_id ?? null,
    permissions: r.permissions ?? undefined,
    isActive: r.is_active,
    createdAt: r.created_at,
  }));
}

export async function getReminderSettings(): Promise<ReminderSettings> {
  if (isDemoMode()) return (await readDB()).reminderSettings;
  const { data } = await getSupabase().from("reminder_settings").select("*").limit(1).single();
  if (!data) return { examWeekday: 5, examTime: "17:00", teacherEnabled: true, studentEnabled: true, parentEnabled: true };
  return {
    examWeekday: data.exam_weekday,
    examTime: String(data.exam_time).slice(0, 5),
    teacherEnabled: data.teacher_reminder_enabled,
    studentEnabled: data.student_reminder_enabled,
    parentEnabled: data.parent_reminder_enabled,
  };
}

// ---------------------------------------------------------------------------
// الملخص ولوحة الشرف
// ---------------------------------------------------------------------------

export async function getSummary(studentId: string): Promise<StudentSummary> {
  const [student, attendance, grades, evaluations, homework] = await Promise.all([
    getStudent(studentId),
    getAttendance(studentId),
    getGrades(studentId),
    getEvaluations(studentId),
    getHomework(studentId),
  ]);
  const present = attendance.filter((a) => a.status === "present" || a.status === "late").length;
  const absent = attendance.filter((a) => a.status === "absent").length;
  const pcts = grades.map((g) => gradePercent(g.score, g.maxScore));
  const avgGrade = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : 0;
  const behaviorAvg = evaluations.length
    ? Math.round((evaluations.reduce((a, e) => a + e.behavior, 0) / evaluations.length) * 10) / 10
    : 0;
  const lastGrade = pcts.length ? pcts[pcts.length - 1] : undefined;
  return {
    studentName: student?.name ?? "طالب",
    points: student?.points ?? 0,
    attendanceRate: attendance.length ? Math.round((present / attendance.length) * 100) : 0,
    sessionsCount: attendance.length,
    presentCount: present,
    absentCount: absent,
    reviewedHomework: homework.filter((h) => h.status === "reviewed").length,
    pendingHomework: homework.filter((h) => h.status === "pending" || h.status === "late").length,
    averageGrade: avgGrade,
    lastGrade,
    behaviorAvg,
  };
}

export async function getLeaderboard(limit = 5): Promise<Student[]> {
  const students = await getStudents();
  return [...students].sort((a, b) => b.points - a.points).slice(0, limit);
}

// ---------------------------------------------------------------------------
// الكتابة — الواجبات (Zero-Bloat: حذف الصورة بعد المراجعة)
// ---------------------------------------------------------------------------

export async function submitHomework(input: {
  studentId: string;
  title: string;
  dueDate: string;
  imagePath: string | null;
  imageBytes?: number | null;
  originalBytes?: number | null;
}): Promise<Homework> {
  if (isDemoMode()) {
    return await writeDB((db) => {
      const student = db.students.find((s) => s.id === input.studentId);
      const hw: Homework = {
        id: uid("hw"),
        studentId: input.studentId,
        title: input.title,
        gradeLevel: student?.gradeLevel ?? "الثالث الإعدادي",
        dueDate: input.dueDate,
        status: "submitted",
        imagePath: input.imagePath,
        imageBytes: input.imageBytes ?? null,
        originalBytes: input.originalBytes ?? null,
        submittedAt: new Date().toISOString(),
      };
      db.homework.unshift(hw);
      return hw;
    });
  }
  const sb = getSupabase();
  const student = await getStudent(input.studentId);
  const { data, error } = await sb
    .from("homework")
    .insert({
      student_id: input.studentId,
      title: input.title,
      grade_level: student?.gradeLevel ?? "الثالث الإعدادي",
      due_date: input.dueDate,
      status: "submitted",
      image_path: input.imagePath,
      image_bytes: input.imageBytes ?? null,
      original_bytes: input.originalBytes ?? null,
      compressed_mime: "image/webp",
      submitted_at: new Date().toISOString(),
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return {
    id: data.id,
    studentId: data.student_id,
    title: data.title,
    gradeLevel: data.grade_level,
    dueDate: data.due_date,
    status: data.status,
    imagePath: data.image_path,
    imageBytes: data.image_bytes,
    originalBytes: data.original_bytes,
    submittedAt: data.submitted_at,
  };
}

export async function reviewHomework(id: string, score?: number | null, feedback?: string | null): Promise<void> {
  if (isDemoMode()) {
    await writeDB((db) => {
      const hw = db.homework.find((h) => h.id === id);
      if (!hw) return;
      hw.status = "reviewed";
      hw.reviewedAt = new Date().toISOString();
      hw.score = score ?? null;
      hw.feedback = feedback ?? null;
      // Zero-Bloat: حذف الصورة نهائياً من التخزين بعد المراجعة
      hw.imagePath = null;
      hw.imageBytes = null;
      const student = db.students.find((s) => s.id === hw.studentId);
      if (student) student.points += 10;
    });
    return;
  }
  const admin = getAdminClient();
  const { data: hw } = await admin.from("homework").select("image_path").eq("id", id).single();
  if (hw?.image_path) {
    await admin.storage.from("homework-images").remove([hw.image_path]);
  }
  await admin
    .from("homework")
    .update({
      status: "reviewed",
      image_path: null,
      image_bytes: null,
      reviewed_at: new Date().toISOString(),
      score: score ?? null,
      feedback: feedback ?? null,
    })
    .eq("id", id);
}

// ---------------------------------------------------------------------------
// الكتابة — الحضور والدرجات والإعلانات والملازم
// ---------------------------------------------------------------------------

export async function importAttendance(
  records: { studentId: string; date: string; status: AttendanceStatus; notes?: string }[],
  source: "manual" | "csv" | "hossasi" = "csv"
): Promise<number> {
  if (isDemoMode()) {
    return await writeDB((db) => {
      let count = 0;
      for (const r of records) {
        const existing = db.attendance.find((a) => a.studentId === r.studentId && a.date === r.date);
        if (existing) {
          existing.status = r.status;
          existing.notes = r.notes;
          existing.source = source;
        } else {
          db.attendance.push({ id: uid("att"), ...r, source });
        }
        count++;
      }
      return count;
    });
  }
  const sb = getSupabase();
  const rows = records.map((r) => ({
    student_id: r.studentId,
    session_date: r.date,
    status: r.status,
    notes: r.notes ?? null,
    source,
  }));
  const { error } = await sb.from("attendance").upsert(rows, { onConflict: "student_id,session_date" });
  if (error) throw new Error(error.message);
  return records.length;
}

export async function addGrade(examId: string, studentId: string, score: number, maxScore = 100): Promise<void> {
  if (isDemoMode()) {
    await writeDB((db) => {
      const existing = db.grades.find((g) => g.examId === examId && g.studentId === studentId);
      if (existing) {
        existing.score = score;
        existing.maxScore = maxScore;
      } else {
        db.grades.push({ id: uid("grade"), examId, studentId, score, maxScore });
      }
    });
    return;
  }
  await getSupabase()
    .from("exam_grades")
    .upsert({ exam_id: examId, student_id: studentId, score, max_score: maxScore }, { onConflict: "exam_id,student_id" });
}

export async function createExam(title: string, date: string, gradeLevel: string, weekNumber?: number): Promise<WeeklyExam> {
  if (isDemoMode()) {
    return await writeDB((db) => {
      const exam: WeeklyExam = { id: uid("exam"), title, date, gradeLevel, weekNumber };
      db.exams.push(exam);
      return exam;
    });
  }
  const { data, error } = await getSupabase()
    .from("weekly_exams")
    .insert({ title, exam_date: date, grade_level: gradeLevel, week_number: weekNumber ?? null })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return { id: data.id, title: data.title, date: data.exam_date, gradeLevel: data.grade_level, weekNumber: data.week_number ?? undefined };
}

export async function createAnnouncement(title: string, body: string, urgent: boolean, targetRole?: Role | null): Promise<Announcement> {
  if (isDemoMode()) {
    return await writeDB((db) => {
      const ann: Announcement = { id: uid("ann"), title, body, urgent, targetRole: targetRole ?? null, createdAt: new Date().toISOString() };
      db.announcements.unshift(ann);
      return ann;
    });
  }
  const { data, error } = await getSupabase()
    .from("announcements")
    .insert({ title, body, is_urgent: urgent, target_role: targetRole ?? null })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return { id: data.id, title: data.title, body: data.body, urgent: data.is_urgent, targetRole: data.target_role ?? null, createdAt: data.created_at };
}

export async function addMaterial(input: {
  title: string;
  gradeLevel: string;
  category: MaterialCategory;
  filePath: string;
  fileSize?: number;
  weekNumber?: number;
}): Promise<Material> {
  if (isDemoMode()) {
    return await writeDB((db) => {
      const mat: Material = {
        id: uid("mat"),
        title: input.title,
        gradeLevel: input.gradeLevel,
        category: input.category,
        filePath: input.filePath,
        fileSize: input.fileSize,
        weekNumber: input.weekNumber,
        createdAt: new Date().toISOString(),
      };
      db.materials.unshift(mat);
      return mat;
    });
  }
  const { data, error } = await getSupabase()
    .from("materials")
    .insert({
      title: input.title,
      grade_level: input.gradeLevel,
      category: input.category,
      file_path: input.filePath,
      file_size: input.fileSize ?? null,
      week_number: input.weekNumber ?? null,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return { id: data.id, title: data.title, gradeLevel: data.grade_level, category: data.category, filePath: data.file_path, fileSize: data.file_size ?? undefined, createdAt: data.created_at };
}

export async function updateReminderSettings(settings: ReminderSettings): Promise<void> {
  if (isDemoMode()) {
    await writeDB((db) => {
      db.reminderSettings = settings;
    });
    return;
  }
  const sb = getSupabase();
  const { data } = await sb.from("reminder_settings").select("id").limit(1).single();
  const payload = {
    exam_weekday: settings.examWeekday,
    exam_time: settings.examTime,
    teacher_reminder_enabled: settings.teacherEnabled,
    student_reminder_enabled: settings.studentEnabled,
    parent_reminder_enabled: settings.parentEnabled,
    updated_at: new Date().toISOString(),
  };
  if (data?.id) await sb.from("reminder_settings").update(payload).eq("id", data.id);
  else await sb.from("reminder_settings").insert(payload);
}

// ---------------------------------------------------------------------------
// الكتابة — أكواد الدخول
// ---------------------------------------------------------------------------

export async function generateCode(
  role: Role,
  studentId?: string | null,
  permissions?: Record<string, boolean>
): Promise<AccessCode> {
  if (isDemoMode()) {
    return await writeDB((db) => {
      const code = generateAccessCode(role);
      const id = uid("code");
      const linkedStudentId = role === "student"
        ? (studentId && db.students.some((s) => s.id === studentId) ? studentId : uid("student"))
        : studentId || null;

      // إنشاء السجلات اللازمة حتى يعمل الكود الجديد مباشرة على البيانات النظيفة
      if (role === "student" && linkedStudentId && !db.students.some((s) => s.id === linkedStudentId)) {
        db.students.push({ id: linkedStudentId, name: "طالب جديد", gradeLevel: "الثالث الإعدادي", className: "مجموعة جديدة", points: 0 });
        db.users.push({ id: linkedStudentId, name: "طالب جديد", role: "student", gradeLevel: "الثالث الإعدادي" });
      }
      if (role === "teacher" && !db.users.some((u) => u.role === "teacher")) {
        db.users.push({ id: uid("teacher"), name: "المدرس", role: "teacher" });
      }
      if (role === "parent") {
        const parentId = uid("parent");
        if (!db.users.some((u) => u.role === "parent" && (linkedStudentId ? db.parents.some((p) => p.id === u.id && p.studentIds.includes(linkedStudentId)) : false))) {
          db.users.push({ id: parentId, name: "ولي أمر جديد", role: "parent" });
          db.parents.push({
            id: parentId,
            name: "ولي أمر جديد",
            studentIds: linkedStudentId ? [linkedStudentId] : [],
            permissions: permissions ?? { grades: true, attendance: true, behavior: true, homework: true, materials: true, summary_whatsapp: true },
          });
        }
      }

      const entry: AccessCode = {
        id,
        code,
        hint: code.slice(-4),
        role,
        studentId: linkedStudentId,
        permissions,
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      db.codes.unshift(entry);
      return entry;
    });
  }
  const { data, error } = await getAdminClient().rpc("generate_access_code", {
    p_role: role,
    p_student_id: studentId ?? null,
    p_permissions: permissions ?? {},
  });
  if (error) throw new Error(error.message);
  const row = Array.isArray(data) ? data[0] : data;
  return { id: row.code_id, code: row.code, hint: row.hint, role, studentId: studentId ?? null, permissions, isActive: true, createdAt: new Date().toISOString() };
}

export async function deactivateCode(id: string): Promise<void> {
  if (id === "code-admin") return; // الكود الرئيسي للإدارة لا يُوقف أبداً
  if (isDemoMode()) {
    await writeDB((db) => {
      const c = db.codes.find((x) => x.id === id);
      if (c?.code === ADMIN_CODE) return;
      if (c) c.isActive = false;
    });
    return;
  }
  await getAdminClient().from("access_codes").update({ is_active: false }).eq("id", id);
}

export async function updateParentPermissions(parentId: string, permissions: Record<string, boolean>): Promise<void> {
  if (isDemoMode()) {
    await writeDB((db) => {
      const p = db.parents.find((x) => x.id === parentId);
      if (p) p.permissions = permissions;
    });
    return;
  }
  await getSupabase().from("parents").update({ permissions }).eq("id", parentId);
}

// ---------------------------------------------------------------------------
// المصادقة — تسجيل الدخول بكود
// ---------------------------------------------------------------------------

export async function loginByCode(code: string): Promise<{ user: User; accessToken?: string } | null> {
  const clean = code.trim().toUpperCase();
  if (isDemoMode()) {
    // الأكواد التجريبية فقط تقرأ البيانات الوهمية؛ كل كود حقيقي يقرأ القاعدة النظيفة
    const scope: DBScope = isDemoAccessCode(clean) ? "demo" : "real";
    const db = loadDB(scope);
    // الكود الرئيسي للإدارة يعمل دائماً على القاعدة النظيفة
    if (clean === ADMIN_CODE || clean.startsWith("MRB-A-")) {
      const entry = db.codes.find((c) => c.code?.toUpperCase() === clean);
      if (entry && !entry.isActive) return null;
      const admin = db.users.find((u) => u.role === "admin") ?? db.users.find((u) => u.id === ADMIN_USER_ID);
      if (admin) return { user: admin };
    }
    const entry = db.codes.find((c) => c.code?.toUpperCase() === clean && c.isActive);
    if (!entry) return null;
    const user = db.users.find((u) => {
      if (entry.role === "admin") return u.role === "admin";
      if (entry.role === "teacher") return u.role === "teacher";
      if (entry.role === "student") return u.id === entry.studentId;
      return u.id === entry.studentId ? false : u.role === "parent" && db.parents.some((p) => p.id === u.id && p.studentIds.includes(entry.studentId ?? ""));
    });
    if (!user) return null;
    return { user };
  }

  // Supabase: عبر Edge Function auth-by-code
  const res = await fetch(`${supabaseUrl()}/functions/v1/auth-by-code`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "" },
    body: JSON.stringify({ code: clean }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  const user = await getUser(json.student_id ?? "");
  if (!user) return null;
  return { user, accessToken: json.access_token };
}

export async function resolveStudentIdForParent(parentId: string): Promise<string[]> {
  const parent = await getParent(parentId);
  return parent?.studentIds ?? [];
}

// ---------------------------------------------------------------------------
// ربط موقع الامتحانات واللايفات
// ---------------------------------------------------------------------------

export async function getExternalLinks(gradeLevel?: string): Promise<ExternalLink[]> {
  if (isDemoMode()) {
    const links = (await readDB()).externalLinks ?? [];
    return links
      .filter((l) => l.active && (!gradeLevel || !l.gradeLevel || l.gradeLevel === gradeLevel))
      .sort((a, b) => (b.scheduledAt ?? b.createdAt).localeCompare(a.scheduledAt ?? a.createdAt));
  }
  const { data } = await getSupabase().from("external_links").select("*").eq("is_active", true).order("created_at", { ascending: false });
  return (data ?? [])
    .filter((r: any) => !gradeLevel || !r.grade_level || r.grade_level === gradeLevel)
    .map((r: any) => ({
      id: r.id,
      title: r.title,
      type: r.type,
      url: r.url,
      gradeLevel: r.grade_level ?? "",
      scheduledAt: r.scheduled_at ?? "",
      active: r.is_active,
      createdAt: r.created_at,
    }));
}

export async function addExternalLink(input: {
  title: string;
  type: "exam" | "live";
  url: string;
  gradeLevel?: string;
  scheduledAt?: string;
}): Promise<ExternalLink> {
  const url = input.url.trim();
  if (!/^https?:\/\//i.test(url)) throw new Error("الرابط يجب أن يبدأ بـ http:// أو https://");
  const entry: ExternalLink = {
    id: uid("link"),
    title: input.title.trim(),
    type: input.type === "live" ? "live" : "exam",
    url,
    gradeLevel: input.gradeLevel?.trim() ?? "",
    scheduledAt: input.scheduledAt?.trim() ?? "",
    active: true,
    createdAt: new Date().toISOString(),
  };
  if (isDemoMode()) {
    await writeDB((db) => {
      db.externalLinks = db.externalLinks ?? [];
      db.externalLinks.unshift(entry);
    });
    return entry;
  }
  const { error } = await getAdminClient().from("external_links").insert({
    title: entry.title,
    type: entry.type,
    url: entry.url,
    grade_level: entry.gradeLevel || null,
    scheduled_at: entry.scheduledAt || null,
    is_active: true,
  });
  if (error) throw new Error(error.message);
  return entry;
}

export async function deleteExternalLink(id: string): Promise<void> {
  if (isDemoMode()) {
    await writeDB((db) => {
      db.externalLinks = (db.externalLinks ?? []).filter((l) => l.id !== id);
    });
    return;
  }
  await getAdminClient().from("external_links").update({ is_active: false }).eq("id", id);
}

// ---------------------------------------------------------------------------
// ربط برنامج حصصي
// ---------------------------------------------------------------------------

export async function getHossasiConfig(): Promise<HossasiConfig> {
  if (isDemoMode()) return (await readDB()).hossasi ?? { enabled: false };
  const { data } = await getAdminClient().from("integration_settings").select("*").eq("provider", "hossasi").maybeSingle();
  return {
    apiKey: data?.api_key ?? process.env.HOSSASI_API_KEY ?? "",
    enabled: Boolean(data?.enabled),
    lastSyncAt: data?.last_sync_at ?? null,
    lastImported: data?.last_imported ?? 0,
  };
}

export async function updateHossasiConfig(patch: Partial<HossasiConfig>): Promise<HossasiConfig> {
  if (isDemoMode()) {
    return await writeDB((db) => {
      db.hossasi = { ...(db.hossasi ?? { enabled: false }), ...patch };
      return db.hossasi;
    });
  }
  const { error } = await getAdminClient().from("integration_settings").upsert({
    provider: "hossasi",
    api_key: patch.apiKey,
    enabled: patch.enabled ?? true,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
  return { ...(await getHossasiConfig()), ...patch };
}

export async function setStudentExternalId(studentId: string, externalLmsId: string): Promise<void> {
  const ext = externalLmsId.trim();
  if (isDemoMode()) {
    await writeDB((db) => {
      const st = db.students.find((x) => x.id === studentId);
      if (st) st.externalLmsId = ext || undefined;
    });
    return;
  }
  await getSupabase().from("students").update({ external_lms_id: ext || null }).eq("id", studentId);
}

export async function recordHossasiSync(imported: number): Promise<void> {
  const now = new Date().toISOString();
  if (isDemoMode()) {
    await writeDB((db) => {
      db.hossasi = { ...(db.hossasi ?? { enabled: false }), lastSyncAt: now, lastImported: imported };
    });
    return;
  }
  await getAdminClient().from("integration_settings").upsert({
    provider: "hossasi",
    enabled: true,
    last_sync_at: now,
    last_imported: imported,
    updated_at: now,
  });
}

export function today(): string {
  return todayISO();
}
