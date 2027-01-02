import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ACTIVATION_CODES,
  ASSIGNMENTS,
  LOGIN_ATTEMPTS,
  PAYMENT_REQUESTS,
  STUDENTS,
} from '../data/mockData';
import type {
  AccessibilityPrefs,
  ActivationCode,
  Assignment,
  LoginAttempt,
  PaymentRequest,
  Role,
  Student,
  ViewId,
} from '../types';

const DEFAULT_PREFS: AccessibilityPrefs = {
  fontScale: 1,
  clearFont: false,
  lineSpacing: false,
  highlightLinks: false,
  darkMode: false,
  highContrast: false,
  noMotion: false,
  bigCursor: false,
  readingRuler: false,
  rulerY: 50,
};

interface Toast { id: number; message: string; type: 'success' | 'info' | 'error' }

interface AppState {
  role: Role | null;
  view: ViewId;
  setView: (v: ViewId) => void;
  enterRole: (r: Role, landing?: ViewId) => void;
  goHome: () => void;
  prefs: AccessibilityPrefs;
  updatePrefs: (patch: Partial<AccessibilityPrefs>) => void;
  resetPrefs: () => void;
  student: Student;
  students: Student[];
  setStudentId: (id: string) => void;
  stars: number;
  addStars: (n: number) => void;
  completedLessons: string[];
  completeLesson: (id: string) => void;
  payments: PaymentRequest[];
  addPayment: (p: PaymentRequest) => void;
  updatePaymentStatus: (id: string, status: PaymentRequest['status']) => void;
  codes: ActivationCode[];
  redeemCode: (code: string) => { ok: boolean; message: string };
  addCode: (c: ActivationCode) => void;
  assignments: Assignment[];
  updateAssignment: (id: string, patch: Partial<Assignment>) => void;
  attempts: LoginAttempt[];
  unbindDevice: (studentId: string) => void;
  deviceUnlockedUntil: number | null;
  subscribed: boolean;
  setSubscribed: (v: boolean) => void;
  activeCourseId: string;
  setActiveCourseId: (id: string) => void;
  activeLessonId: string;
  setActiveLessonId: (id: string) => void;
  activeExamId: string;
  setActiveExamId: (id: string) => void;
  toasts: Toast[];
  toast: (message: string, type?: Toast['type']) => void;
}

const AppContext = createContext<AppState | null>(null);
const PREFS_KEY = 'midad-a11y-prefs';

function loadPrefs(): AccessibilityPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<Role | null>(null);
  const [view, setView] = useState<ViewId>('home');
  const [prefs, setPrefs] = useState<AccessibilityPrefs>(loadPrefs);
  const [studentId, setStudentId] = useState(STUDENTS[0].id);
  const [students, setStudents] = useState(STUDENTS);
  const [stars, setStars] = useState(STUDENTS[0].stars);
  const [completedLessons, setCompletedLessons] = useState<string[]>(['l-1', 'l-2', 'l-6', 'l-8']);
  const [payments, setPayments] = useState<PaymentRequest[]>(PAYMENT_REQUESTS);
  const [codes, setCodes] = useState<ActivationCode[]>(ACTIVATION_CODES);
  const [assignments, setAssignments] = useState<Assignment[]>(ASSIGNMENTS);
  const [attempts, setAttempts] = useState<LoginAttempt[]>(LOGIN_ATTEMPTS);
  const [deviceUnlockedUntil, setDeviceUnlockedUntil] = useState<number | null>(null);
  const [subscribed, setSubscribed] = useState(true);
  const [activeCourseId, setActiveCourseId] = useState('c-1');
  const [activeLessonId, setActiveLessonId] = useState('l-1');
  const [activeExamId, setActiveExamId] = useState('ex-1');
  const [toasts, setToasts] = useState<Toast[]>([]);

  const student = students.find((s) => s.id === studentId) || students[0];

  useEffect(() => {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch { /* ignore */ }
    const root = document.documentElement;
    root.style.setProperty('--font-scale', String(prefs.fontScale));
    root.style.setProperty('--line-scale', prefs.lineSpacing ? '2' : '1.6');
    root.classList.toggle('dark', prefs.darkMode && !prefs.highContrast);
    root.classList.toggle('a11y-contrast', prefs.highContrast);
    root.classList.toggle('a11y-clear-font', prefs.clearFont);
    root.classList.toggle('a11y-links', prefs.highlightLinks);
    root.classList.toggle('a11y-no-motion', prefs.noMotion);
    root.classList.toggle('a11y-big-cursor', prefs.bigCursor);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', prefs.darkMode ? '#0B1120' : '#0F172A');
  }, [prefs]);

  const updatePrefs = useCallback((patch: Partial<AccessibilityPrefs>) => {
    setPrefs((p) => ({ ...p, ...patch }));
  }, []);

  const resetPrefs = useCallback(() => setPrefs(DEFAULT_PREFS), []);

  const toast = useCallback((message: string, type: Toast['type'] = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const enterRole = useCallback((r: Role, landing?: ViewId) => {
    setRole(r);
    const map: Record<Role, ViewId> = {
      student: 'student-dashboard',
      parent: 'parent-dashboard',
      specialist: 'specialist-dashboard',
      institution: 'institution-dashboard',
      assistant: 'assistant-dashboard',
      support: 'support-fund',
      admin: 'admin-dashboard',
    };
    setView(landing || map[r]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goHome = useCallback(() => {
    setRole(null);
    setView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setStudentIdSafe = useCallback((id: string) => {
    setStudentId(id);
    const s = STUDENTS.find((x) => x.id === id);
    if (s) setStars(s.stars);
  }, []);

  const addStars = useCallback((n: number) => setStars((s) => s + n), []);
  const completeLesson = useCallback((id: string) => {
    setCompletedLessons((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setStars((s) => s + 10);
  }, []);

  const addPayment = useCallback((p: PaymentRequest) => {
    setPayments((prev) => [p, ...prev]);
  }, []);

  const updatePaymentStatus = useCallback((id: string, status: PaymentRequest['status']) => {
    setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  }, []);

  const addCode = useCallback((c: ActivationCode) => setCodes((prev) => [c, ...prev]), []);

  const redeemCode = useCallback((raw: string) => {
    const code = raw.trim().toUpperCase();
    const found = codes.find((c) => c.code.toUpperCase() === code);
    if (!found) return { ok: false, message: 'الكود غير صحيح، تأكد من الأحرف والأرقام.' };
    if (!found.active || found.usedBy) return { ok: false, message: 'هذا الكود تم استخدامه أو انتهت صلاحيته.' };
    if (found.expires < '2027-01-02') return { ok: false, message: 'انتهت صلاحية هذا الكود.' };
    setCodes((prev) => prev.map((c) => (c.code === found.code ? { ...c, active: false, usedBy: student.name } : c)));
    setSubscribed(true);
    toast(`تم تفعيل «${found.plan}» بنجاح 🎉`);
    return { ok: true, message: `تم تفعيل ${found.plan} لمدة ${found.days} يوم.` };
  }, [codes, student.name, toast]);

  const updateAssignment = useCallback((id: string, patch: Partial<Assignment>) => {
    setAssignments((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }, []);

  const unbindDevice = useCallback((studentIdToUnbind: string) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentIdToUnbind ? { ...s, deviceId: '', deviceLabel: 'لا يوجد جهاز مرتبط' } : s))
    );
    setDeviceUnlockedUntil(Date.now() + 10 * 60 * 1000);
    toast('تم فك ربط الجهاز، يمكن للطالب تسجيل الدخول من جهاز جديد خلال ١٠ دقائق.');
  }, [toast]);

  const value: AppState = {
    role, view, setView, enterRole, goHome, prefs, updatePrefs, resetPrefs,
    student, students, setStudentId: setStudentIdSafe, stars, addStars,
    completedLessons, completeLesson, payments, addPayment, updatePaymentStatus,
    codes, redeemCode, addCode, assignments, updateAssignment, attempts,
    unbindDevice, deviceUnlockedUntil, subscribed, setSubscribed,
    activeCourseId, setActiveCourseId, activeLessonId, setActiveLessonId,
    activeExamId, setActiveExamId, toasts, toast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
