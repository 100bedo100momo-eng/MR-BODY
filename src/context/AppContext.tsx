import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { COUPONS, INITIAL_RESERVATIONS, STUDENTS } from '../data/mockData';
import type {
  AccessibilityPrefs, Coupon, Lecture, Reservation, Student, Toast, ViewId,
} from '../types';

export const TODAY = '2027-01-02';

const DEFAULT_PREFS: AccessibilityPrefs = {
  fontScale: 1, clearFont: false, lineSpacing: false, highlightLinks: false,
  darkMode: false, highContrast: false, noMotion: false, bigCursor: false,
  readingRuler: false, rulerY: 50,
};

const PREFS_KEY = 'physics-pros-a11y-prefs';

export interface QuizResult { score: number; total: number; date: string; passed: boolean }

interface AppState {
  view: ViewId;
  setView: (v: ViewId) => void;
  prefs: AccessibilityPrefs;
  updatePrefs: (patch: Partial<AccessibilityPrefs>) => void;
  resetPrefs: () => void;
  students: Student[];
  student: Student;
  setStudentId: (id: string) => void;
  lookupStudent: (id: string) => Student | undefined;
  quizResults: Record<string, QuizResult>;
  solveQuiz: (lecture: Lecture, correct: number) => boolean;
  extendedHours: Record<string, number>;
  lectureEndsAt: (lecture: Lecture) => Date;
  lectureExpired: (lecture: Lecture) => boolean;
  compensatedLectures: string[];
  useCompensation: (lectureId: string) => boolean;
  extendLecture: (lectureId: string) => boolean;
  reservations: Reservation[];
  bookWorkshop: (title: string, detail: string) => void;
  bookExam: (title: string, detail: string) => void;
  bookBook: (title: string, detail: string) => void;
  coupons: Coupon[];
  redeemCoupon: (code: string) => { ok: boolean; message: string };
  toggleNotification: (device: keyof Student['notifications'], targetId?: string) => void;
  accessUntil: string;
  toasts: Toast[];
  toast: (message: string, type?: Toast['type']) => void;
}

const AppContext = createContext<AppState | null>(null);

function loadPrefs(): AccessibilityPrefs {
  try { return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') }; }
  catch { return DEFAULT_PREFS; }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [view, setViewState] = useState<ViewId>('home');
  const [prefs, setPrefs] = useState<AccessibilityPrefs>(loadPrefs);
  const [students, setStudents] = useState<Student[]>(STUDENTS);
  const [studentId, setStudentId] = useState(STUDENTS[0].id);
  const [quizResults, setQuizResults] = useState<Record<string, QuizResult>>({
    'PP-3042:L-W1': { score: 2, total: 2, date: '2026-12-26', passed: true },
    'PP-3042:L-B1': { score: 2, total: 2, date: '2026-12-27', passed: true },
    'PP-2187:L-B1': { score: 2, total: 2, date: '2027-01-01', passed: true },
    'PP-3059:L-W1': { score: 1, total: 2, date: '2026-12-24', passed: false },
  });
  const [extendedHours, setExtendedHours] = useState<Record<string, number>>({});
  const [compensatedLectures, setCompensatedLectures] = useState<string[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>(INITIAL_RESERVATIONS);
  const [coupons, setCoupons] = useState<Coupon[]>(COUPONS);
  const [accessUntil, setAccessUntil] = useState('2027-01-09');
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
  }, [prefs]);

  const toast = useCallback((message: string, type: Toast['type'] = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);

  const setView = useCallback((v: ViewId) => {
    setViewState(v);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const updatePrefs = useCallback((p: Partial<AccessibilityPrefs>) => setPrefs((prev) => ({ ...prev, ...p })), []);
  const resetPrefs = useCallback(() => setPrefs(DEFAULT_PREFS), []);
  const lookupStudent = useCallback((id: string) => students.find((s) => s.id.toUpperCase() === id.trim().toUpperCase()), [students]);

  const solveQuiz = useCallback((lecture: Lecture, correct: number) => {
    const total = lecture.quiz.questions.length;
    const passed = correct >= Math.ceil(total * 0.6);
    setQuizResults((prev) => ({
      ...prev,
      [`${student.id}:${lecture.id}`]: { score: correct, total, date: TODAY, passed },
    }));
    if (passed) {
      setStudents((prev) => prev.map((s) => s.id === student.id
        ? { ...s, quizScores: [...s.quizScores.filter((q) => q.lectureId !== lecture.id), { lectureId: lecture.id, title: lecture.quiz.title, score: Math.round((correct / total) * 40), total: 40, date: TODAY }] }
        : s));
      toast(`اجتزت الكويز (${correct}/${total}) 🎉 اتفتحت لك المحاضرة دلوقتي`);
    } else {
      toast(`حصلت على ${correct}/${total}.. لازم تجمع ${Math.ceil(total * 0.6)} على الأقل لتفتح المحاضرة، جرّب تاني`, 'error');
    }
    return passed;
  }, [student.id, toast]);

  const lectureEndsAt = useCallback((lecture: Lecture) => {
    const d = new Date(`${lecture.activatedAt}T23:59:00`);
    d.setDate(d.getDate() + lecture.validDays);
    d.setHours(d.getHours() + (extendedHours[`${student.id}:${lecture.id}`] ?? lecture.extendedHours));
    return d;
  }, [extendedHours, student.id]);

  const lectureExpired = useCallback((lecture: Lecture) => lectureEndsAt(lecture).getTime() < new Date(`${TODAY}T23:59:00`).getTime(), [lectureEndsAt]);

  const useCompensation = useCallback((lectureId: string) => {
    if (student.compensationLeft <= 0) {
      toast('رصيد التعويض خلص لسنة ٢٠٢٦–٢٠٢٧، حسابك بيتحول أونلاين تلقائياً.', 'error');
      return false;
    }
    const left = student.compensationLeft - 1;
    setStudents((prev) => prev.map((s) => s.id === student.id ? {
      ...s,
      compensationLeft: left,
      track: left === 0 ? 'online' : s.track,
      attendance: [{ date: TODAY, status: 'تعويض أونلاين' }, ...s.attendance],
    } : s));
    setCompensatedLectures((prev) => [...new Set([...prev, `${student.id}:${lectureId}`])]);
    toast(left === 0
      ? 'تم استخدام آخر تعويض أونلاين ✓ حسابك اتحوّل تلقائياً لمسار الأونلاين.'
      : `تم تعويض الحصة أونلاين ✓ رصيدك المتبقي: ${left} من ٣ مرات سنوياً`);
    return true;
  }, [student.id, student.compensationLeft, toast]);

  const extendLecture = useCallback((lectureId: string) => {
    if (student.extensionLeft <= 0) {
      toast('استنفدت مرتين التمديد المتاحتين سنوياً.', 'error');
      return false;
    }
    const left = student.extensionLeft - 1;
    const key = `${student.id}:${lectureId}`;
    setExtendedHours((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 24 }));
    setStudents((prev) => prev.map((s) => s.id === student.id ? { ...s, extensionLeft: left } : s));
    toast(`اتمدّدت المحاضرة ٢٤ ساعة إضافية ✓ رصيد التمديد المتبقي: ${left} من ٢`);
    return true;
  }, [student.id, student.extensionLeft, toast]);

  const addReservation = (type: Reservation['type'], itemTitle: string, detail: string, status: Reservation['status']) => {
    const r: Reservation = { id: `RSV-${Math.floor(2000 + Math.random() * 7999)}`, type, itemTitle, detail, studentId: student.id, date: TODAY, status };
    setReservations((prev) => [r, ...prev]);
    return r;
  };

  const bookWorkshop = (title: string, detail: string) => {
    const r = addReservation('workshop', title, detail, 'بانتظار التنسيق');
    toast(`تم تسجيل حجز الـ Workshop (${r.id}) ✓ هيتم التواصل معاك للتنسيق`);
  };
  const bookExam = (title: string, detail: string) => {
    addReservation('exam', title, detail, 'مؤكّد');
    toast('اتحجز ميعاد امتحان الشهر في السنتر ✓ ميعادك مؤكّد');
  };
  const bookBook = (title: string, detail: string) => {
    addReservation('book', title, detail, 'قيد الشحن');
    toast('تم تسجيل طلب الملزمة ✓ تقدر تتابع حالة الشحن من البروفايل');
  };

  const redeemCoupon = useCallback((raw: string) => {
    const code = raw.trim().toUpperCase();
    const found = coupons.find((c) => c.code.toUpperCase() === code);
    if (!found) return { ok: false, message: 'الكود غير صحيح.. تأكد من الحروف والأرقام.' };
    if (!found.active || found.usedBy) return { ok: false, message: 'الكود مستخدم أو انتهت صلاحيته.' };
    setCoupons((prev) => prev.map((c) => c.code === found.code ? { ...c, active: false, usedBy: student.name } : c));
    const d = new Date(`${TODAY}T12:00:00`);
    d.setDate(d.getDate() + found.days);
    setAccessUntil(d.toISOString().slice(0, 10));
    toast(`تم تفعيل «${found.title}» لمدة ${found.days} يوم ✓`);
    return { ok: true, message: `تم تفعيل ${found.title} حتى ${d.toISOString().slice(0, 10)}` };
  }, [coupons, student.name, toast]);

  const toggleNotification = (device: keyof Student['notifications'], targetId?: string) => {
    const id = targetId || student.id;
    setStudents((prev) => prev.map((s) => s.id === id
      ? { ...s, notifications: { ...s.notifications, [device]: !s.notifications[device] } } : s));
    toast('تم تحديث أجهزة إشعارات ولي الأمر ✓', 'info');
  };

  return (
    <AppContext.Provider value={{
      view, setView, prefs, updatePrefs, resetPrefs, students, student, setStudentId, lookupStudent,
      quizResults, solveQuiz, extendedHours, lectureEndsAt, lectureExpired, compensatedLectures,
      useCompensation, extendLecture, reservations, bookWorkshop, bookExam, bookBook,
      coupons, redeemCoupon, toggleNotification, accessUntil, toasts, toast,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
