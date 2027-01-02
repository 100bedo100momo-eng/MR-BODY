import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { AttendanceStatus, HomeworkStatus, MaterialCategory, Role } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const WEEKDAYS_AR = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

export function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", year: "numeric" }).format(d);
}

export function formatDateShort(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short" }).format(d);
}

export function formatBytes(bytes?: number | null): string {
  if (bytes == null) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function uid(prefix = "id"): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

// الكود الرئيسي للإدارة — أرقام فقط، بلا حروف، بصلاحيات كاملة ولا يمكن إيقافه
export const ADMIN_CODE = "999999";
export const ADMIN_USER_ID = "admin-1";

// الأكواد التجريبية فقط ترى البيانات الوهمية؛ أي كود ينشئه الإدارة يبدأ بقاعدة نظيفة
export const DEMO_ACCESS_CODES = [
  "MRB-T-000001",
  "MRB-ST-000001",
  "MRB-ST-000002",
  "MRB-P-000001",
  "MRB-P-000002",
] as const;

export function isDemoAccessCode(code: string): boolean {
  return (DEMO_ACCESS_CODES as readonly string[]).includes(code.trim().toUpperCase());
}

export function isStaff(role?: Role | null): boolean {
  return role === "admin" || role === "teacher";
}

export function isAdmin(role?: Role | null): boolean {
  return role === "admin";
}

// توليد كود دخول بصيغة MRB-A-XXXXXX / MRB-T-XXXXXX / MRB-ST-XXXXXX / MRB-P-XXXXXX
export function generateAccessCode(role: Role): string {
  const prefix = role === "admin" ? "MRB-A" : role === "teacher" ? "MRB-T" : role === "student" ? "MRB-ST" : "MRB-P";
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let tail = "";
  for (let i = 0; i < 6; i++) tail += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${tail}`;
}

export function detectRoleFromCode(code: string): Role | null {
  const c = code.trim().toUpperCase();
  // أكواد الإدارة سرية ولا يظهر نوعها في صفحة الدخول
  if (c === ADMIN_CODE || c.startsWith("MRB-A")) return null;
  if (c.startsWith("MRB-T")) return "teacher";
  if (c.startsWith("MRB-ST")) return "student";
  if (c.startsWith("MRB-P")) return "parent";
  return null;
}

export const ATTENDANCE_LABELS: Record<AttendanceStatus, string> = {
  present: "حاضر",
  absent: "غائب",
  late: "متأخر",
  excused: "غائب بعذر",
};

export const HOMEWORK_LABELS: Record<HomeworkStatus, string> = {
  pending: "لم يُسلّم بعد",
  submitted: "تم التسليم — بانتظار المراجعة",
  reviewed: "تم تسليم ومراجعة الواجب",
  late: "متأخر — لم يُسلّم",
};

export const MATERIAL_LABELS: Record<MaterialCategory, string> = {
  booklet: "ملزمة",
  poster: "بوستر قوانين",
  summary: "ملخص",
  exam: "امتحان",
};

export const ROLE_LABELS: Record<Role, string> = {
  admin: "الإدارة (كل الصلاحيات)",
  teacher: "المدرس",
  student: "الطالب",
  parent: "ولي الأمر",
};

export function gradePercent(score: number, maxScore: number): number {
  if (!maxScore) return 0;
  return Math.round((score / maxScore) * 100);
}

export function gradeColor(pct: number): string {
  if (pct >= 90) return "text-gold";
  if (pct >= 75) return "text-Chem-bright";
  if (pct >= 60) return "text-amber-600";
  return "text-red-500";
}
