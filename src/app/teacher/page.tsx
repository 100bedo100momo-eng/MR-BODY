import { redirect } from "next/navigation";
import Link from "next/link";
import { Users, FileText, CalendarCheck, Star, UploadCloud, Megaphone, BookOpen, BellRing } from "lucide-react";
import { getSession } from "@/lib/session";
import {
  getStudents,
  getHomework,
  getAttendance,
  getGrades,
  getExams,
  getMaterials,
  getAnnouncements,
  getLeaderboard,
  getReminderSettings,
  getExternalLinks,
  getHossasiConfig,
} from "@/lib/store";
import { DashboardHeader } from "@/components/DashboardHeader";
import { DashboardSidebarMenu, type SidebarLink, type SidebarSection } from "@/components/DashboardSidebarMenu";
import { Mascot } from "@/components/Mascot";
import { HomeworkReviewQueue } from "@/components/HomeworkReviewQueue";
import { AttendanceImport } from "@/components/AttendanceImport";
import { GradesEntry } from "@/components/GradesEntry";
import { MaterialsManager } from "@/components/MaterialsManager";
import { AnnouncementsManager } from "@/components/AnnouncementsManager";
import { ReminderSettingsForm } from "@/components/ReminderSettingsForm";
import { ExternalLinksManager } from "@/components/ExternalLinksManager";
import { HossasiSettings } from "@/components/HossasiSettings";
import { Card, SectionTitle, StatCard, AttendanceBadge } from "@/components/ui";
import { formatDate, gradePercent } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TeacherPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "teacher" && session.role !== "admin") redirect("/student");
  const isAdmin = session.role === "admin";

  const [students, homework, attendance, grades, exams, materials, announcements, leaderboard, settings, externalLinks, hossasi] = await Promise.all([
    getStudents(),
    getHomework(),
    getAttendance(),
    getGrades(),
    getExams(),
    getMaterials(),
    getAnnouncements(),
    getLeaderboard(5),
    getReminderSettings(),
    getExternalLinks(),
    getHossasiConfig(),
  ]);

  const studentNames = Object.fromEntries(students.map((s) => [s.id, s.name]));
  const pendingReview = homework.filter((h) => h.status === "submitted" || h.status === "late").length;
  const today = new Date().toISOString().slice(0, 10);
  const todayAttendance = attendance.filter((a) => a.date === today);
  const hossasiStatus = {
    enabled: hossasi.enabled,
    configured: Boolean(hossasi.apiKey),
    lastSyncAt: hossasi.lastSyncAt ?? null,
    lastImported: hossasi.lastImported ?? 0,
    webhookUrl: "/api/hossasi/sync",
  };

  const avgGrade = grades.length ? Math.round(grades.reduce((a, g) => a + gradePercent(g.score, g.maxScore), 0) / grades.length) : 0;

  const sections: SidebarSection[] = [
    {
      id: "overview",
      label: "نظرة عامة",
      icon: "overview",
      content: (
        <>
          <div className="flex flex-col items-center justify-between gap-4 rounded-4xl bg-gradient-to-l from-brand-900 to-brand-700 p-6 text-white shadow-soft md:flex-row">
            <div>
              <h1 className="text-2xl font-black md:text-3xl">
                {isAdmin ? `أهلاً ${session.name} — لوحة الإدارة` : "أهلاً مستر بودي"}
              </h1>
              <p className="mt-1 text-Chem-soft/90">
                {isAdmin
                  ? "إدارتك كاملة: تصحيح الواجبات، الدرجات، الحضور، الملازم، الإعلانات والتذكيرات — وإنشاء الحسابات من لوحة الإدارة السرية."
                  : `عندك ${pendingReview} واجب بانتظار المراجعة اليوم — خلّينا نخلصهم ونحذف الصور!`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">{students.length} طالب</span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">متوسط الدرجات: {avgGrade}%</span>
                <Link href="/teacher/homework" className="rounded-full bg-white/15 px-3 py-1 text-sm font-bold transition hover:bg-white/25">
                  صفحة التصحيح الكاملة
                </Link>
              </div>
            </div>
            <Mascot message="عاش يا مستر! راجع الواجبات وارفع الدرجات — وأنا هتابع معاك" size={130} className="shrink-0" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard icon={<Users className="h-6 w-6" />} label="إجمالي الطلاب" value={students.length} sub="في كل المجموعات" />
            <StatCard icon={<FileText className="h-6 w-6" />} label="واجبات بانتظار المراجعة" value={pendingReview} tone={pendingReview ? "red" : "green"} sub="تُحذف الصورة بعد المراجعة" />
            <StatCard icon={<CalendarCheck className="h-6 w-6" />} label="حضور اليوم" value={todayAttendance.length} sub={todayAttendance.length ? `${todayAttendance.filter((a) => a.status === "present").length} حاضر` : "لم يُسجّل بعد"} />
            <StatCard icon={<Star className="h-6 w-6" />} label="متوسط الدرجات" value={`${avgGrade}%`} tone="gold" sub={`${grades.length} درجة مسجلة`} />
          </div>
        </>
      ),
    },
    {
      id: "homework",
      label: "تصحيح الواجبات",
      icon: "homework",
      badge: pendingReview,
      content: (
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <SectionTitle><FileText className="h-5 w-5 text-brand-700" /> طابور التصحيح</SectionTitle>
            <Link href="/teacher/homework" className="inline-flex items-center gap-1.5 rounded-xl border border-brand-900/10 bg-mint px-3 py-1.5 text-xs font-extrabold text-brand-900 transition hover:bg-Chem/15">
              فتح صفحة التصحيح الكاملة ←
            </Link>
          </div>
          <HomeworkReviewQueue homework={homework} studentNames={studentNames} />
        </Card>
      ),
    },
    {
      id: "attendance",
      label: "استيراد الحضور",
      icon: "attendance",
      content: (
        <Card>
          <SectionTitle><UploadCloud className="h-5 w-5 text-brand-700" /> استيراد الحضور من حصصي</SectionTitle>
          <AttendanceImport students={students} />
        </Card>
      ),
    },
    {
      id: "grades",
      label: "درجات الامتحانات",
      icon: "grades",
      content: (
        <Card>
          <SectionTitle><Star className="h-5 w-5 text-gold" /> درجات الامتحانات الأسبوعية</SectionTitle>
          <GradesEntry students={students} exams={exams} grades={grades} />
        </Card>
      ),
    },
    {
      id: "materials",
      label: "الملازم والبوسترات",
      icon: "materials",
      content: (
        <Card>
          <SectionTitle><BookOpen className="h-5 w-5 text-brand-700" /> مكتبة الملازم والبوسترات</SectionTitle>
          <MaterialsManager materials={materials} />
        </Card>
      ),
    },
    {
      id: "announcements",
      label: "الإعلانات",
      icon: "announcements",
      content: (
        <Card>
          <SectionTitle><Megaphone className="h-5 w-5 text-gold" /> شريط الإعلانات العاجلة</SectionTitle>
          <AnnouncementsManager announcements={announcements} />
        </Card>
      ),
    },
    {
      id: "leaderboard",
      label: "لوحة الشرف",
      icon: "leaderboard",
      content: (
        <Card>
          <SectionTitle><Users className="h-5 w-5 text-gold" /> لوحة شرف الأسبوع</SectionTitle>
          {leaderboard.length === 0 ? (
            <p className="text-sm text-charcoal/50">لا يوجد طلاب بعد</p>
          ) : (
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
          )}
        </Card>
      ),
    },
    {
      id: "attendance-log",
      label: "سجل الحضور",
      icon: "attendance-log",
      content: (
        <Card>
          <SectionTitle><CalendarCheck className="h-5 w-5 text-brand-700" /> آخر سجلات الحضور</SectionTitle>
          {attendance.length === 0 ? (
            <p className="text-sm text-charcoal/50">لا توجد سجلات بعد — استورد من حصصي أو سجّل يدوياً</p>
          ) : (
            <ul className="max-h-96 space-y-2 overflow-y-auto pl-1">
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
      ),
    },
    {
      id: "reminders",
      label: "التذكيرات",
      icon: "reminders",
      content: (
        <Card>
          <SectionTitle><BellRing className="h-5 w-5 text-brand-700" /> التذكيرات الأسبوعية الذكية</SectionTitle>
          <ReminderSettingsForm settings={settings} />
        </Card>
      ),
    },
  ];

  sections.splice(4, 0,
    {
      id: "links",
      label: "الامتحانات واللايفات",
      icon: "links",
      content: (
        <Card>
          <SectionTitle><Megaphone className="h-5 w-5 text-brand-700" /> روابط الامتحانات واللايفات</SectionTitle>
          <ExternalLinksManager links={externalLinks} />
        </Card>
      ),
    },
    {
      id: "hossasi",
      label: "ربط حصصي",
      icon: "hossasi",
      content: (
        <Card>
          <SectionTitle><UploadCloud className="h-5 w-5 text-brand-700" /> ربط حصصي — الحضور والغياب</SectionTitle>
          <HossasiSettings status={hossasiStatus} canConfigure={isAdmin} students={students.map((st) => ({ id: st.id, name: st.name, externalLmsId: st.externalLmsId }))} />
        </Card>
      ),
    }
  );

  const links: SidebarLink[] = isAdmin
    ? [
        { href: "/admin", label: "إنشاء الحسابات", icon: "accounts" },
        { href: "/student", label: "لوحة الطالب", icon: "student" },
        { href: "/parent", label: "بوابة ولي الأمر", icon: "parent" },
      ]
    : [];

  return (
    <div className="min-h-screen">
      <DashboardHeader name={session.name} role={session.role} demo={session.demo} />
      <DashboardSidebarMenu
        sections={sections}
        links={links}
        defaultId="overview"
        title={isAdmin ? "قائمة الإدارة" : "قائمة المدرس"}
      />
    </div>
  );
}
