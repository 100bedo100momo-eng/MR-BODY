export type Role =
  | 'student'
  | 'parent'
  | 'specialist'
  | 'institution'
  | 'assistant'
  | 'support'
  | 'admin';

export type ViewId =
  | 'home'
  | 'student-dashboard'
  | 'course-player'
  | 'exam'
  | 'activities'
  | 'assignments'
  | 'qr-card'
  | 'parent-dashboard'
  | 'specialist-dashboard'
  | 'institution-dashboard'
  | 'assistant-dashboard'
  | 'support-fund'
  | 'admin-dashboard'
  | 'directory'
  | 'training'
  | 'assessment'
  | 'consultations'
  | 'subscription';

export type PastelTone = 'blue' | 'apricot' | 'pink' | 'mint' | 'violet';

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
  id: string;
  name: string;
  phone: string;
  code: string;
  grade: string;
  governorate: string;
  center: string;
  parentName: string;
  parentPhone: string;
  avatarColor: string;
  stars: number;
  activeDays: number;
  subscriptionPlan: string;
  subscriptionEnds: string;
  deviceId: string;
  deviceLabel: string;
  secondDevice?: string;
}

export interface Course {
  id: string;
  title: string;
  subject: string;
  stage: string;
  teacher: string;
  teacherRole: string;
  tone: PastelTone;
  coverEmoji: string;
  lessonsCount: number;
  completedLessons: number;
  duration: string;
  rating: number;
  price: number;
  isFree?: boolean;
  units: CourseUnit[];
}

export interface CourseUnit {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  durationMin: number;
  videoSource: string; // m3u8 or demo stream
  hlsEnabled: boolean;
  pdfAttachment?: string;
  requiresPrevious: boolean;
  hasQuiz?: boolean;
}

export interface Activity {
  id: string;
  title: string;
  domain: 'أكاديمية' | 'اللغة والتخاطب' | 'المعرفية' | 'السلوك والقيم' | 'التأهيل التكنولوجي';
  description: string;
  ageRange: string;
  starsReward: number;
  emoji: string;
  tone: PastelTone;
  plays: number;
  questions: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Exam {
  id: string;
  title: string;
  course: string;
  durationMin: number;
  questions: ExamQuestion[];
}

export interface ExamQuestion {
  id: string;
  type: 'mcq' | 'essay';
  text: string;
  options?: string[];
  correctIndex?: number;
  explanation?: string;
  points: number;
}

export interface Assignment {
  id: string;
  title: string;
  course: string;
  student: string;
  dueDate: string;
  status: 'مطلوب' | 'قيد التصحيح' | 'مُصحّح';
  fileName?: string;
  grade?: number;
  feedback?: string;
}

export interface PaymentRequest {
  id: string;
  student: string;
  phone: string;
  method: 'فودافون كاش' | 'إنستاباي' | 'أورنج كاش' | 'بنك' | 'فوري';
  senderNumber: string;
  amount: number;
  plan: string;
  receiptName: string;
  date: string;
  status: 'قيد المراجعة' | 'مقبول' | 'مرفوض';
}

export interface ActivationCode {
  code: string;
  plan: string;
  days: number;
  usedBy?: string;
  expires: string;
  active: boolean;
}

export interface LoginAttempt {
  id: string;
  student: string;
  device: string;
  ip: string;
  governorate: string;
  time: string;
  status: 'مسموح' | 'مشبوه' | 'محظور';
  reason?: string;
}

export interface Specialist {
  id: string;
  name: string;
  title: string;
  specialty: string;
  governorate: string;
  years: number;
  rating: number;
  reviews: number;
  sessions: number;
  tone: PastelTone;
  avatar: string;
  bio: string;
  available: boolean;
  price: number;
}

export interface IepGoal {
  id: string;
  domain: string;
  goal: string;
  score: number; // 1..5
  notes?: string;
}

export interface TrainingCourse {
  id: string;
  title: string;
  audience: string;
  hours: number;
  lessons: number;
  tone: PastelTone;
  emoji: string;
  trainer: string;
  certificate: boolean;
  enrolled: number;
}

export interface CenterAttendance {
  date: string;
  status: 'حاضر' | 'غائب' | 'متأخر';
  notes?: string;
}
