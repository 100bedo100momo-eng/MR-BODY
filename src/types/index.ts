export type Track = 'center' | 'online';
export type Stage = '3rd' | '2nd';
export type ViewId = 'home' | 'student' | 'parent' | 'admin';

export type Tone = 'blue' | 'cyan' | 'navy' | 'violet' | 'amber' | 'mint' | 'rose';

export interface AccessibilityPrefs {
  fontScale: number;
  clearFont: boolean;
  lineSpacing: boolean;
  highlightLinks: boolean;
  darkMode: boolean;
  highContrast: boolean;
  noMotion: boolean;
  bigCursor: boolean;
  readingRuler: boolean;
  rulerY: number;
}

export interface Student {
  id: string; // e.g. PP-3042 — used by parent lookup
  name: string;
  phone: string;
  parentPhone: string;
  parentName: string;
  stage: Stage;
  track: Track;
  active: boolean;
  compensationLeft: number; // 3 per year, center -> online substitution
  extensionLeft: number; // 2 per year, +24h per lecture
  deviceId: string;
  deviceLabel: string;
  notifications: { father: boolean; mother: boolean; desktop: boolean };
  attendance: { date: string; status: 'حاضر' | 'غائب' | 'تعويض أونلاين' }[];
  quizScores: { lectureId: string; title: string; score: number; total: number; date: string }[];
  examScores: { title: string; score: number; total: number; date: string }[];
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LecturePart {
  id: string;
  title: string;
  durationMin: number;
  source: string; // .m3u8 or demo
  pdf?: string;
}

export interface Lecture {
  id: string;
  title: string;
  week: string;
  date: string;
  stage: Stage;
  category: 'محاضرة' | 'مراجعة' | 'ليلة الامتحان';
  durationLabel: string;
  validDays: number; // 7 days from activation
  activatedAt: string; // ISO date
  extendedHours: number;
  quiz: {
    title: string;
    durationMin: number;
    questions: QuizQuestion[];
  };
  parts: LecturePart[];
  homeworkVideoTitle: string;
  classSheet: string;
}

export interface WorkshopSlot {
  id: string;
  title: string;
  mode: 'center' | 'Zoom workshop';
  date: string;
  time: string;
  seatsLeft: number;
  stage: Stage;
}

export interface ExamSlot {
  id: string;
  title: string;
  date: string;
  time: string;
  center: string;
  seatsLeft: number;
}

export interface BookItem {
  id: string;
  title: string;
  stage: Stage;
  price: number;
  desc: string;
}

export interface Reservation {
  id: string;
  type: 'workshop' | 'exam' | 'book';
  itemTitle: string;
  detail: string;
  studentId: string;
  date: string;
  status: 'مؤكّد' | 'بانتظار التنسيق' | 'قيد الشحن' | 'تم الاستلام';
}

export interface Coupon {
  code: string;
  title: string;
  days: number;
  usedBy?: string;
  active: boolean;
  expires: string;
}

export interface LoginAttempt {
  id: string;
  student: string;
  device: string;
  time: string;
  status: 'مسموح' | 'مشبوه';
  ip: string;
}

export interface Toast { id: number; message: string; type: 'success' | 'info' | 'error' }
