import { redirect } from "next/navigation";
import { Users, FileText, CalendarCheck, Star, Trophy, KeyRound, UploadCloud, BellRing, Megaphone, BookOpen } from "lucide-react";
import { getSession } from "@/lib/session";
import {
  getStudents,
  getHomework,
  getAttendance,
  getGrades,
  getExams,
  getAccessCodes,
  getMaterials,
  getAnnouncements,
  getLeaderboard,
  getReminderSettings,
} from "@/lib/store";
import { DashboardHeader } from "@/components/DashboardHeader";
import { Mascot } from "@/components/Mascot";
import { HomeworkReviewQueue } from "@/components/HomeworkReviewQueue";
import { AttendanceImport } from "@/components/AttendanceImport";
import { GradesEntry } from "@/components/GradesEntry";
import { CodesManager } from "@/components/CodesManager";
import { MaterialsManager } from "@/components/MaterialsManager";
import { AnnouncementsManager } from "@/components/AnnouncementsManager";
import { ReminderSettingsForm } from "@/components/ReminderSettingsForm";
import { Card, SectionTitle, StatCard, AttendanceBadge } from "@/components/ui";
import { formatDate, gradePercent } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TeacherPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "teacher" && session.role !== "admin") redirect("/student");

  const [students, homework, attendance, grades, exams, codes, materials, announcements, leaderboard, settings] = await Promise.all([
    getStudents(),
    getHomework(),
    getAttendance(),
    getGrades(),
    getExams(),
    getAccessCodes(),
    getMaterials(),
    getAnnouncements(),
    getLeaderboard(5),
    getReminderSettings(),
  ]);

  const studentNames = Object.fromEntries(students.map((s) => [s.id, s.name]));
  const pendingReview = homework.filter((h) => h.status === "submitted" || h.status === "late").length;
  const today = new Date().toISOString().slice(0, 10);
  const todayAttendance = attendance.filter((a) => a.date === today);
  const avgGrade = grades.length ? Math.round(grades.reduce((a, g) => a + gradePercent(g.score, g.maxScore), 0) / grades.length) : 0;

  return (
    <div className="min-h-screen">
      <DashboardHeader name={session.name} role={session.role} />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {/* ترحيب */}
        <div className="flex flex-col items-center justify-between gap-4 rounded-4xl bg-gradient-to-l from-brand-900 to-brand-700 p-6 text-white shadow-soft md:flex-row">
          <div>
            <h1 className="text-2xl font-black md:text-3xl">
              {session.role === "admin" ? `أهلاً ${session.name} — لوحة الإدارة` : "أهلاً مستر بودي"}
            </h1>
            <p className="mt-1 text-Chem-soft/90">
              {session.role === "admin"
                ? "إدارتك كاملة: الأكواد، الدرجات، الحضور، الواجبات، الملازم، الإعلانات والتذكيرات — بكل الصلاحيات."
                : `عندك ${pendingReview} واجب بانتظار المراجعة اليوم — خلّينا نخلصهم ونحذف الصور!`}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">{students.length} طالب</span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">متوسط الدرجات: {avgGrade}%</span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">{codes.filter((c) => c.isActive).length} كود نشط</span>
            </div>
          </div>
          <Mascot message="عاش يا مستر! راجع الواجبات وارفع الدرجات — وأنا هتابع معاك" size={130} className="shrink-0" />
        </div>

        {/* إحصائيات */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={<Users className="h-6 w-6" />} label="إجمالي الطلاب" value={students.length} sub="في كل المجموعات" />
          <StatCard icon={<FileText className="h-6 w-6" />} label="واجبات بانتظار المراجعة" value={pendingReview} tone={pendingReview ? "red" : "green"} sub="تُحذف الصورة بعد المراجعة" />
          <StatCard icon={<CalendarCheck className="h-6 w-6" />} label="حضور اليوم" value={todayAttendance.length} sub={todayAttendance.length ? `${todayAttendance.filter((a) => a.status === "present").length} حاضر` : "لم يُسجّل بعد"} />
          <StatCard icon={<Star className="h-6 w-6" />} label="متوسط الدرجات" value={`${avgGrade}%`} tone="gold" sub={`${grades.length} درجة مسجلة`} />
        </div>

        {/* مراجعة الواجبات */}
        <Card>
          <SectionTitle><FileText className="h-5 w-5 text-brand-700" /> مراجعة الواجبات المسلّمة (Zero-Bloat)</SectionTitle>
          <HomeworkReviewQueue homework={homework} studentNames={studentNames} />
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* استيراد الحضور */}
          <Card>
            <SectionTitle><UploadCloud className="h-5 w-5 text-brand-700" /> استيراد الحضور من حصصي</SectionTitle>
            <AttendanceImport students={students} />
          </Card>

          {/* إدخال الدرجات */}
          <Card>
            <SectionTitle><Star className="h-5 w-5 text-gold" /> درجات الامتحانات الأسبوعية</SectionTitle>
            <GradesEntry students={students} exams={exams} grades={grades} />
          </Card>

          {/* أكواد الدخول */}
          <Card className="lg:col-span-2">
            <SectionTitle><KeyRound className="h-5 w-5 text-brand-700" /> أكواد الدخول وصلاحيات ولي الأمر</SectionTitle>
            <CodesManager codes={codes} students={students} isAdmin={session.role === "admin"} />
          </Card>

          {/* الملازم */}
          <Card>
            <SectionTitle><BookOpen className="h-5 w-5 text-brand-700" /> مكتبة الملازم والبوسترات</SectionTitle>
            <MaterialsManager materials={materials} />
          </Card>

          {/* الإعلانات */}
          <Card>
            <SectionTitle><Megaphone className="h-5 w-5 text-gold" /> شريط الإعلانات العاجلة</SectionTitle>
            <AnnouncementsManager announcements={announcements} />
          </Card>

          {/* لوحة الشرف */}
          <Card>
            <SectionTitle><Trophy className="h-5 w-5 text-gold" /> لوحة شرف الأسبوع</SectionTitle>
            <ol className="space-y-2.5">
              {leaderboard.map((s, i) => (
                <li key={s.id} className="flex items-center justify-between rounded-2xl bg-mint/60 px-4 py-3">
                  <span className="flex items-center gap-3">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-black ${i === 0 ? "bg-gold text-white" : "bg-brand-900/10 text-brand-900"}`}>
                      {i + 1}
                    </span>
                    <span className="font-bold text-brand-950">{s.name}</span>
                  </span>
                  <span className="font-black text-brand-800">{s.points} نقطة</span>
                </li>
              ))}
            </ol>
          </Card>

          {/* آخر الحضور */}
          <Card>
            <SectionTitle><CalendarCheck className="h-5 w-5 text-brand-700" /> آخر سجلات الحضور</SectionTitle>
            {attendance.length === 0 ? (
              <p className="text-sm text-charcoal/50">لا توجد سجلات بعد — استورد من حصصي أو سجّل يدوياً</p>
            ) : (
              <ul className="max-h-72 space-y-2 overflow-y-auto pl-1">
                {attendance.slice(0, 20).map((a) => (
                  <li key={a.id} className="flex items-center justify-between rounded-xl bg-mint/60 px-3 py-2 text-sm">
                    <span className="font-bold text-brand-950">{studentNames[a.studentId] ?? "طالب"}</span>
                    <span className="flex items-center gap-2">
                      <span className="text-xs text-charcoal/50">{formatDate(a.date)}</span>
                      <AttendanceBadge status={a.status} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* التذكيرات */}
          <Card className="lg:col-span-2">
            <SectionTitle><BellRing className="h-5 w-5 text-brand-700" /> التذكيرات الأسبوعية الذكية</SectionTitle>
            <ReminderSettingsForm settings={settings} />
          </Card>
        </div>
      </main>
    </div>
  );
}
