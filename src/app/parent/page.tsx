import { redirect } from "next/navigation";
import Link from "next/link";
import { CalendarCheck, Star, FileText, HeartHandshake, Megaphone, BadgeCheck, Clock } from "lucide-react";
import { getSession } from "@/lib/session";
import { getParent, getStudents, getSummary, getAttendance, getGrades, getExams, getEvaluations, getHomework, getAnnouncements, getExternalLinks } from "@/lib/store";
import { DashboardHeader } from "@/components/DashboardHeader";
import { WhatsAppSummary } from "@/components/WhatsAppSummary";
import { ExternalLinksManager } from "@/components/ExternalLinksManager";
import { GradesChart, AttendancePie, EvaluationRadar } from "@/components/Charts";
import { Card, SectionTitle, StatCard, ProgressBar, HomeworkBadge, EmptyState } from "@/components/ui";
import { formatDate, gradePercent } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ParentPage({
  searchParams,
}: {
  searchParams: Promise<{ student?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "parent" && session.role !== "admin") redirect("/student");

  const params = await searchParams;
  // للإدارة صلاحية معاينة بوابة أي طالب بكل الصلاحيات
  const parent = session.role === "admin"
    ? {
        id: session.userId,
        name: session.name,
        studentIds: (await getStudents()).map((s) => s.id),
        permissions: { grades: true, attendance: true, behavior: true, homework: true, materials: true, summary_whatsapp: true },
      }
    : await getParent(session.userId);
  const studentIds = parent?.studentIds ?? [];
  if (!studentIds.length) redirect("/login");

  const externalLinks = await getExternalLinks();
  const selected = params.student && studentIds.includes(params.student) ? params.student : studentIds[0];
  const perms = parent?.permissions ?? {};
  const can = (key: string) => perms[key] !== false;

  const [summary, attendance, grades, exams, evaluations, homework, announcements] = await Promise.all([
    getSummary(selected),
    getAttendance(selected),
    getGrades(selected),
    getExams(),
    getEvaluations(selected),
    getHomework(selected),
    getAnnouncements("parent"),
  ]);

  const examById = new Map(exams.map((e) => [e.id, e]));
  const chartData = grades
    .map((g) => ({ name: examById.get(g.examId)?.title.replace("امتحان الأسبوع ", "أ") ?? "امتحان", pct: gradePercent(g.score, g.maxScore) }))
    .slice(-8);

  const present = attendance.filter((a) => a.status === "present").length;
  const absent = attendance.filter((a) => a.status === "absent").length;
  const late = attendance.filter((a) => a.status === "late").length;
  const excused = attendance.filter((a) => a.status === "excused").length;

  const latestEval = evaluations[0];
  const evalAvg = evaluations.length
    ? {
        participation: Math.round((evaluations.reduce((a, e) => a + e.participation, 0) / evaluations.length) * 10) / 10,
        focus: Math.round((evaluations.reduce((a, e) => a + e.focus, 0) / evaluations.length) * 10) / 10,
        behavior: Math.round((evaluations.reduce((a, e) => a + e.behavior, 0) / evaluations.length) * 10) / 10,
      }
    : { participation: 0, focus: 0, behavior: 0 };

  return (
    <div className="min-h-screen">
      <DashboardHeader name={session.name} role={session.role} demo={session.demo} />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {/* اختيار الابن */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-2 text-2xl font-black text-brand-950">
            <HeartHandshake className="h-7 w-7 text-brand-700" />
            متابعة {summary.studentName}
          </h1>
          {studentIds.length > 1 && (
            <div className="flex gap-2">
              {studentIds.map((id) => (
                <Link
                  key={id}
                  href={`/parent?student=${id}`}
                  className={`rounded-2xl px-4 py-2 text-sm font-bold transition ${id === selected ? "bg-brand-800 text-white" : "border border-brand-900/15 bg-white text-brand-900 hover:bg-mint"}`}
                >
                  {id === selected ? summary.studentName : "ابن آخر"}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* بطاقة الملخص الفوري */}
        <Card className="bg-gradient-to-l from-brand-900 to-brand-700 text-white">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-black">ملخص {summary.studentName} — هذا الأسبوع</h2>
              <div className="mt-3 grid grid-cols-2 gap-x-8 gap-y-2 text-sm font-bold text-Chem-soft/95 sm:grid-cols-3">
                <span>الحضور: {summary.attendanceRate}%</span>
                <span>متوسط الدرجات: {summary.averageGrade}%</span>
                <span>النقاط: {summary.points}</span>
                <span>واجبات مراجعة: {summary.reviewedHomework}</span>
                <span>واجبات متأخرة: {summary.pendingHomework}</span>
                <span>السلوك: {summary.behaviorAvg} / 5</span>
              </div>
            </div>
            {can("summary_whatsapp") && <WhatsAppSummary summary={summary} whatsapp={parent?.whatsapp} />}
          </div>
        </Card>

        {/* إعلانات */}
        {announcements.length > 0 && (
          <div className="space-y-2">
            {announcements.slice(0, 2).map((a) => (
              <div key={a.id} className={`flex items-start gap-3 rounded-3xl border px-5 py-4 ${a.urgent ? "border-gold/50 bg-gold/10" : "border-brand-900/10 bg-white"}`}>
                <Megaphone className={`mt-0.5 h-5 w-5 shrink-0 ${a.urgent ? "text-gold" : "text-brand-700"}`} />
                <div>
                  <div className="font-extrabold text-brand-950">{a.title}</div>
                  <div className="text-sm leading-6 text-charcoal/70">{a.body}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* إحصائيات سريعة */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {can("attendance") && (
            <StatCard icon={<CalendarCheck className="h-6 w-6" />} label="نسبة الحضور" value={`${summary.attendanceRate}%`} sub={`${summary.presentCount} حصة من ${summary.sessionsCount}`} />
          )}
          {can("grades") && (
            <StatCard icon={<Star className="h-6 w-6" />} label="متوسط الدرجات" value={`${summary.averageGrade}%`} tone="gold" sub={summary.lastGrade != null ? `آخر امتحان: ${summary.lastGrade}%` : undefined} />
          )}
          {can("homework") && (
            <StatCard icon={<FileText className="h-6 w-6" />} label="واجبات لم تُسلّم" value={summary.pendingHomework} tone={summary.pendingHomework ? "red" : "green"} sub={`${summary.reviewedHomework} تمت مراجعتها`} />
          )}
          {can("behavior") && (
            <StatCard icon={<HeartHandshake className="h-6 w-6" />} label="التقييم السلوكي" value={`${summary.behaviorAvg} / 5`} tone="dark" sub="المشاركة والتركيز والسلوك" />
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {can("attendance") && (
            <Card>
              <SectionTitle><CalendarCheck className="h-5 w-5 text-brand-700" /> الحضور والغياب</SectionTitle>
              <AttendancePie present={present} absent={absent} late={late} excused={excused} />
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-xs font-bold text-charcoal/60">
                  <span>نسبة الحضور</span>
                  <span>{summary.attendanceRate}%</span>
                </div>
                <ProgressBar value={summary.attendanceRate} />
              </div>
              {attendance.length > 0 && (
                <ul className="mt-4 space-y-1.5 text-sm">
                  {attendance.slice(0, 5).map((a) => (
                    <li key={a.id} className="flex items-center justify-between rounded-xl bg-mint/60 px-3 py-2">
                      <span className="font-bold text-brand-950">{formatDate(a.date)}</span>
                      <span className={`font-bold ${a.status === "present" ? "text-Chem-bright" : a.status === "absent" ? "text-red-500" : "text-amber-600"}`}>
                        {a.status === "present" ? "حاضر" : a.status === "absent" ? "غائب" : a.status === "late" ? "متأخر" : "غائب بعذر"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}

          {can("grades") && (
            <Card>
              <SectionTitle><Star className="h-5 w-5 text-gold" /> تطور مستوى {summary.studentName}</SectionTitle>
              <GradesChart data={chartData} />
            </Card>
          )}

          {can("behavior") && (
            <Card>
              <SectionTitle><HeartHandshake className="h-5 w-5 text-brand-700" /> تقييمات الحصة</SectionTitle>
              <EvaluationRadar participation={evalAvg.participation} focus={evalAvg.focus} behavior={evalAvg.behavior} />
              {latestEval && (
                <div className="mt-2 rounded-2xl bg-mint/70 px-4 py-3 text-sm text-charcoal/70">
                  <span className="font-bold text-brand-900">آخر تقييم ({formatDate(latestEval.date)}):</span>{" "}
                  مشاركة {latestEval.participation}/5 · تركيز {latestEval.focus}/5 · سلوك {latestEval.behavior}/5
                  {latestEval.comment && <span className="block mt-1">“{latestEval.comment}”</span>}
                </div>
              )}
            </Card>
          )}

          {can("homework") && (
            <Card>
              <SectionTitle><FileText className="h-5 w-5 text-brand-700" /> حالة تسليم الواجبات</SectionTitle>
              {homework.length === 0 ? (
                <EmptyState title="لا توجد واجبات بعد" />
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
                      {(h.status === "pending" || h.status === "late") && (
                        <div className="mt-2 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-700">
                          <Clock className="h-4 w-4" /> لم يُسلّم بعد — شجع ابنك على التسليم
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </div>
        <Card>
          <SectionTitle><FileText className="h-5 w-5 text-brand-700" /> الامتحانات واللايفات</SectionTitle>
          <ExternalLinksManager links={externalLinks} readOnly />
        </Card>
      </main>
    </div>
  );
}
