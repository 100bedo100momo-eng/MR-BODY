// MR-BODY — الأنواع الأساسية المشتركة بين الواجهة وقاعدة البيانات

export type Role = "admin" | "teacher" | "student" | "parent";
export type AttendanceStatus = "present" | "absent" | "late" | "excused";
export type HomeworkStatus = "pending" | "submitted" | "reviewed" | "late";
export type MaterialCategory = "booklet" | "poster" | "summary" | "exam";

export interface User {
  id: string;
  name: string;
  role: Role;
  phone?: string;
  gradeLevel?: string;
  avatarUrl?: string;
}

export interface Student {
  id: string;
  name: string;
  gradeLevel: string;
  className: string;
  points: number;
  phone?: string;
  externalLmsId?: string;
}

export interface Parent {
  id: string;
  name: string;
  phone?: string;
  whatsapp?: string;
  studentIds: string[];
  permissions: Record<string, boolean>;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  notes?: string;
  source: "manual" | "csv" | "hossasi";
}

export interface WeeklyExam {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  gradeLevel: string;
  weekNumber?: number;
}

export interface ExamGrade {
  id: string;
  examId: string;
  studentId: string;
  score: number;
  maxScore: number;
  notes?: string;
}

export interface SessionEvaluation {
  id: string;
  studentId: string;
  date: string;
  participation: number; // 1-5
  focus: number; // 1-5
  behavior: number; // 1-5
  comment?: string;
}

export interface Homework {
  id: string;
  studentId: string;
  title: string;
  gradeLevel: string;
  dueDate: string;
  status: HomeworkStatus;
  imagePath?: string | null; // مسار التخزين أو data-URL (وضع العرض)
  imageBytes?: number | null;
  originalBytes?: number | null;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  score?: number | null;
  feedback?: string | null;
}

export interface Material {
  id: string;
  title: string;
  gradeLevel: string;
  weekNumber?: number;
  category: MaterialCategory;
  filePath: string;
  fileSize?: number;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  urgent: boolean;
  targetRole?: Role | null;
  createdAt: string;
}

export interface AccessCode {
  id: string;
  code?: string; // يظهر فقط في وضع العرض المحلي
  hint: string;
  role: Role;
  studentId?: string | null;
  permissions?: Record<string, boolean>;
  isActive: boolean;
  createdAt: string;
}

export interface ReminderSettings {
  examWeekday: number; // 0 = الأحد ... 6 = السبت
  examTime: string; // HH:mm
  teacherEnabled: boolean;
  studentEnabled: boolean;
  parentEnabled: boolean;
}

export interface StudentSummary {
  studentName: string;
  points: number;
  attendanceRate: number; // 0-100
  sessionsCount: number;
  presentCount: number;
  absentCount: number;
  reviewedHomework: number;
  pendingHomework: number;
  averageGrade: number; // 0-100
  lastGrade?: number;
  behaviorAvg: number; // 1-5
}

export interface ExternalLink {
  id: string;
  title: string;
  type: "exam" | "live";
  url: string;
  gradeLevel?: string; // فارغ = لكل الصفوف
  scheduledAt?: string;
  active: boolean;
  createdAt: string;
}

export interface HossasiConfig {
  apiKey?: string; // يُحفظ على الخادم فقط ولا يُرسل للمتصفح
  enabled: boolean;
  lastSyncAt?: string | null;
  lastImported?: number;
}

export interface Session {
  userId: string;
  role: Role;
  name: string;
  gradeLevel?: string;
  accessToken?: string; // Supabase فقط
  demo?: boolean; // جلسة تجريبية ببيانات وهمية فقط
}
