import { redirect } from "next/navigation";
import { FileText, Trophy, CalendarCheck, Star, Megaphone, Download, Eye, UploadCloud, BadgeCheck } from "lucide-react";
import { getSession } from "@/lib/session";
import { getSummary, getHomework, getMaterials, getAnnouncements, getLeaderboard, getGrades, getExams, getAttendance, getExternalLinks } from "@/lib/store";
import { DashboardHeader } from "@/components/DashboardHeader";
import { Mascot } from "@/components/Mascot";
import { HomeworkUploader } from "@/components/HomeworkUploader";
import { GradesChart, AttendancePie } from "@/components/Charts";
import { Card, SectionTitle, StatCard, ProgressBar, HomeworkBadge, EmptyState } from "@/components/ui";
import { formatDate, formatDateShort, gradePercent, MATERIAL_LABELS } from "@/lib/utils";
import { ExternalLinksManager } from "@/components/ExternalLinksManager";

export const dynamic = "force-dynamic";

export default async function StudentPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "student" && session.role !== "admin") redirect("/parent");

  // الإدارة تبدأ بمعاينة أول طالب، ويمكنها التنقل بين الطلاب من القائمة
  const viewStudentId = session.role === "admin" ? "student-1" : session.userId;
  const viewGradeLevel = session.role === "admin" ? "الثالث الإعدادي" : session.gradeLevel;

  const [summary, homework, materials, announcements, leaderboard, grades, exams, attendance, externalLinks] = await Promise.all([
    getSummary(viewStudentId),
    getHomework(viewStudentId),
    getMaterials(viewGradeLevel),
    getAnnouncements("student"),
    getLeaderboard(5),
    getGrades(viewStudentId),
    getExams(),
    getAttendance(viewStudentId),
    getExternalLinks(viewGradeLevel),
  ]);

  const pending = homework.filter((h) => h.status === "pending" || h.status === "late");
  const submitted = homework.filter((h) => h.status === "submitted");
  const reviewed = homework.filter((h) => h.status === "reviewed");

  // رسالة مستر بودي حسب الحالة
  const mascotMessage =
    pending.length > 0
      ? "ذاكر يا بطل وخلص واجبك! عندك واجب متأخر مستنيك"
      : submitted.length > 0
        ? "عاش! مستر بودي فخور بيك — واجبك وصل وبيراجعه دلوقتي"
        : reviewed.length > 0
          ? "عاش يا وحش! مستر بودي فخور بيك — واصل للمراجعة"
          : "جهز نفسك للامتحان يا بطل! راجع ملازمك وحل واجباتك";

  const examById = new Map(exams.map((e) => [e.id, e]));
  const chartData = grades
    .map((g) => ({ name: examById.get(g.examId)?.title.replace("امتحان الأسبوع ", "أ") ?? "امتحان", pct: gradePercent(g.score, g.maxScore) }))
    .slice(-8);

  const present = attendance.filter((a) => a.status === "present").length;
  const absent = attendance.filter((a) => a.status === "absent").length;
  const late = attendance.filter((a) => a.status === "late").length;
  const excused = attendance.filter((a) => a.status === "excused").length;

  return (
    <div className="min-h-screen">
      <DashboardHeader name={session.name} role={session.role} demo={session.demo} />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {/* ترحيب + مستر بودي */}
        <div className="flex flex-col items-center justify-between gap-4 rounded-4xl bg-gradient-to-l from-brand-900 to-brand-700 p-6 text-white shadow-soft md:flex-row">
          <div>
            <h1 className="text-2xl font-black md:text-3xl">أهلاً يا {session.name}</h1>
            <p className="mt-1 text-Chem-soft/90">نقاطك الحالية: {summary.points} نقطة — واصل التقدم!</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">نسبة الحضور: {summary.attendanceRate}%</span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">متوسط الدرجات: {summary.averageGrade}%</span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">واجبات مراجعة: {summary.reviewedHomework}</span>
            </div>
          </div>
          <Mascot message={mascotMessage} size={130} className="shrink-0" />
        </div>

        {/* إعلانات */}
        {announcements.length > 0 && (
          <div className="space-y-2">
            {announcements.slice(0, 2).map((a) => (
              <div
                key={a.id}
                className={`flex items-start gap-3 rounded-3xl border px-5 py-4 ${a.urgent ? "border-gold/50 bg-gold/10" : "border-brand-900/10 bg-white"}`}
              >
                <Megaphone className={`mt-0.5 h-5 w-5 shrink-0 ${a.urgent ? "text-gold" : "text-brand-700"}`} />
                <div>
                  <div className="font-extrabold text-brand-950">{a.title}</div>
                  <div className="text-sm leading-6 text-charcoal/70">{a.body}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* إحصائيات */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={<CalendarCheck className="h-6 w-6" />} label="نسبة الحضور" value={`${summary.attendanceRate}%`} sub={`${summary.presentCount} حصة من ${summary.sessionsCount}`} />
          <StatCard icon={<Star className="h-6 w-6" />} label="متوسط الدرجات" value={`${summary.averageGrade}%`} tone="gold" sub={summary.lastGrade != null ? `آخر امتحان: ${summary.lastGrade}%` : undefined} />
          <StatCard icon={<FileText className="h-6 w-6" />} label="واجبات لم تُسلّم" value={pending.length} tone={pending.length ? "red" : "green"} sub={submitted.length ? `${submitted.length} بانتظار المراجعة` : undefined} />
          <StatCard icon={<Trophy className="h-6 w-6" />} label="نقاطي" value={summary.points} tone="gold" sub="لوحة الشرف الأسبوعية" />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* تسليم واجب */}
          <Card>
            <SectionTitle><UploadCloud className="h-5 w-5 text-brand-700" /> تسليم واجب جديد</SectionTitle>
            <HomeworkUploader />
          </Card>

          {/* حالة الواجبات */}
          <Card>
            <SectionTitle><FileText className="h-5 w-5 text-brand-700" /> حالة واجباتي</SectionTitle>
            {homework.length === 0 ? (
              <EmptyState title="لا توجد واجبات بعد" hint="سلّم أول واجب من الأداة المجاورة" />
            ) : (
              <ul className="space-y-3">
                {homework.slice(0, 6).map((h) => (
                  <li key={h.id} className="rounded-2xl border border-brand-900/8 bg-mint/50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-brand-950">{h.title}</span>
                      <HomeworkBadge status={h.status} />
                    </div>
                    <div className="mt-1 text-xs text-charcoal/50">الاستحقاق: {formatDate(h.dueDate)}</div>
                    {h.status === "reviewed" && (
                      <div className="mt-2 flex items-start gap-2 rounded-xl bg-Chem/10 px-3 py-2 text-sm font-bold text-brand-800">
                        <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                          تم تسليم ومراجعة الواجب
                          {h.score != null && ` — الدرجة: ${h.score}`}
                          {h.feedback && <span className="block font-normal text-charcoal/70">{h.feedback}</span>}
                        </span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* تطور الدرجات */}
          <Card>
            <SectionTitle><Star className="h-5 w-5 text-gold" /> تطور مستواي في الامتحانات</SectionTitle>
            <GradesChart data={chartData} />
          </Card>

          {/* الحضور */}
          <Card>
            <SectionTitle><CalendarCheck className="h-5 w-5 text-brand-700" /> حضور وغياب</SectionTitle>
            <AttendancePie present={present} absent={absent} late={late} excused={excused} />
            <div className="mt-3">
              <div className="mb-1 flex justify-between text-xs font-bold text-charcoal/60">
                <span>نسبة الحضور</span>
                <span>{summary.attendanceRate}%</span>
              </div>
              <ProgressBar value={summary.attendanceRate} />
            </div>
          </Card>

          {/* الملازم */}
          <Card>
            <SectionTitle><FileText className="h-5 w-5 text-brand-700" /> الملازم والبوسترات</SectionTitle>
            {materials.length === 0 ? (
              <EmptyState title="لا توجد ملازم بعد" hint="ستظهر هنا ملازم وبوسترات مستر بودي" />
            ) : (
              <ul className="space-y-3">
                {materials.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 rounded-2xl border border-brand-900/8 bg-mint/50 p-4">
                    <div className="min-w-0">
                      <div className="truncate font-bold text-brand-950">{m.title}</div>
                      <div className="text-xs text-charcoal/50">
                        {MATERIAL_LABELS[m.category]} · {m.gradeLevel}
                        {m.weekNumber ? ` · الأسبوع ${m.weekNumber}` : ""}
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <a href={m.filePath} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-brand-800 px-3 py-2 text-xs font-bold text-white transition hover:bg-brand-700">
                        <Eye className="h-4 w-4" /> معاينة
                      </a>
                      <a href={m.filePath} download className="inline-flex items-center gap-1.5 rounded-xl border border-brand-900/15 bg-white px-3 py-2 text-xs font-bold text-brand-900 transition hover:bg-mint">
                        <Download className="h-4 w-4" /> تحميل
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* لوحة الشرف */}
          <Card>
            <SectionTitle><Trophy className="h-5 w-5 text-gold" /> لوحة شرف الأسبوع</SectionTitle>
            <ol className="space-y-2.5">
              {leaderboard.map((s, i) => (
                <li
                  key={s.id}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3 ${s.id === viewStudentId ? "bg-Chem/15 ring-1 ring-Chem/50" : "bg-mint/60"}`}
                >
                  <span className="flex items-center gap-3">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-black ${i === 0 ? "bg-gold text-white" : "bg-brand-900/10 text-brand-900"}`}>
                      {i + 1}
                    </span>
                    <span className="font-bold text-brand-950">{s.name}</span>
                    {s.id === viewStudentId && <span className="rounded-full bg-Chem px-2 py-0.5 text-[11px] font-black text-brand-950">أنت</span>}
                  </span>
                  <span className="font-black text-brand-800">{s.points} نقطة</span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
        <Card>
          <SectionTitle><FileText className="h-5 w-5 text-brand-700" /> الامتحانات واللايفات</SectionTitle>
          <ExternalLinksManager links={externalLinks} readOnly />
        </Card>
      </main>
    </div>
  );
}
