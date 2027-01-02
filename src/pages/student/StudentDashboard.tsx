import React, { useState } from 'react';
import {
  ArrowLeft, Award, BookOpen, CalendarDays, ClipboardList, CreditCard,
  FileCheck, Flame, PlayCircle, QrCode, Sparkles, Star, Trophy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { COURSES } from '../../data/mockData';
import { Badge, IconTile, ProgressBar, SectionHeader, Tabs, TONE } from '../../components/common/UI';

export const StudentDashboard: React.FC = () => {
  const { student, stars, completedLessons, assignments, subscribed, setView, setActiveCourseId, setActiveLessonId } = useApp();
  const [tab, setTab] = useState('courses');

  const openCourse = (courseId: string) => {
    setActiveCourseId(courseId);
    const course = COURSES.find((c) => c.id === courseId);
    const next = course?.units.flatMap((u) => u.lessons).find((l) => !completedLessons.includes(l.id)) || course?.units[0].lessons[0];
    if (next) setActiveLessonId(next.id);
    setView('course-player');
  };

  const totalLessons = COURSES.reduce((a, c) => a + c.units.flatMap((u) => u.lessons).length, 0);
  const overall = Math.round((completedLessons.length / totalLessons) * 100);
  const pendingAssignments = assignments.filter((a) => a.student.includes(student.name.split(' ')[0]) && a.status !== 'مُصحّح').length;

  return (
    <div className="space-y-6 animate-fadeUp">
      {/* Welcome card */}
      <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3.5">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl font-display text-xl font-extrabold text-white shadow-sm"
            style={{ background: student.avatarColor }}>{student.name.charAt(0)}</span>
          <div>
            <div className="font-display text-lg font-bold">أهلاً يا {student.name.split(' ')[0]} 👋</div>
            <div className="text-xs muted">{student.grade} · {student.center} · كود الطالب {student.code}</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <Badge tone={subscribed ? 'mint' : 'danger'}>{subscribed ? student.subscriptionPlan + ' · سارية' : 'الاشتراك منتهي'}</Badge>
              <Badge tone="blue">تنتهي في {student.subscriptionEnds}</Badge>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setView('qr-card')} className="btn-ghost"><QrCode className="h-4 w-4" /> كارنيه QR</button>
          <button onClick={() => setView('subscription')} className="btn-primary"><CreditCard className="h-4 w-4" /> الباقات</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'نجومي', value: `${stars} ⭐`, tone: 'apricot' as const, icon: <Star className="h-5 w-5" />, note: '+١٠ عن كل درس' },
          { label: 'أيام النشاط', value: `${student.activeDays} يوم`, tone: 'mint' as const, icon: <Flame className="h-5 w-5" />, note: 'استمرار رائع!' },
          { label: 'تقدم الدروس', value: `${overall}%`, tone: 'blue' as const, icon: <BookOpen className="h-5 w-5" />, note: `${completedLessons.length} من ${totalLessons} درس` },
          { label: 'واجبات معلّقة', value: `${pendingAssignments}`, tone: 'violet' as const, icon: <FileCheck className="h-5 w-5" />, note: 'راجع مواعيد التسليم' },
        ].map((s) => (
          <div key={s.label} className="card-surface p-4">
            <div className="mb-2 flex items-center justify-between"><IconTile icon={s.icon} tone={s.tone} size="sm" /><span className="text-[10px] muted">{s.note}</span></div>
            <div className="font-display text-xl font-extrabold">{s.value}</div>
            <div className="text-xs muted">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick shortcuts */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: 'أنشطة وألعاب', icon: <Sparkles className="h-5 w-5" />, tone: 'apricot' as const, view: 'activities' as const },
          { label: 'امتحاناتي', icon: <ClipboardList className="h-5 w-5" />, tone: 'pink' as const, view: 'exam' as const },
          { label: 'واجباتي', icon: <FileCheck className="h-5 w-5" />, tone: 'mint' as const, view: 'assignments' as const },
          { label: 'تقرير ولي الأمر', icon: <Award className="h-5 w-5" />, tone: 'violet' as const, view: 'parent-dashboard' as const },
        ].map((q) => (
          <button key={q.view} onClick={() => setView(q.view)} className="card-surface row-hover flex items-center gap-2.5 p-3 text-right">
            <IconTile icon={q.icon} tone={q.tone} size="sm" /><span className="text-xs font-bold">{q.label}</span>
          </button>
        ))}
      </div>

      <Tabs active={tab} onChange={setTab} items={[
        { id: 'courses', label: 'كورساتي', icon: <BookOpen className="h-4 w-4" /> },
        { id: 'progress', label: 'تقدمي ونجومي', icon: <Trophy className="h-4 w-4" /> },
        { id: 'schedule', label: 'جدولي وحضور السنتر', icon: <CalendarDays className="h-4 w-4" /> },
      ]} />

      {tab === 'courses' && (
        <div>
          <SectionHeader title="الكورسات المسجّلة" subtitle="يُفتح الدرس التالي بعد إنهاء الدرس السابق أو اجتياز امتحانه" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COURSES.map((c) => {
              const t = TONE[c.tone];
              const courseLessonIds = c.units.flatMap((u) => u.lessons.map((l) => l.id));
              const doneCount = courseLessonIds.filter((id) => completedLessons.includes(id)).length + Math.max(0, c.completedLessons - courseLessonIds.length);
              const pct = Math.min(100, Math.round((doneCount / c.lessonsCount) * 100));
              return (
                <div key={c.id} className="card-surface overflow-hidden">
                  <div className={`flex items-center justify-between p-4 ${t.soft}`}>
                    <span className="text-3xl">{c.coverEmoji}</span>
                    <Badge tone={c.tone}>{c.stage}</Badge>
                  </div>
                  <div className="p-4">
                    <div className="font-display text-sm font-bold">{c.title}</div>
                    <div className="mt-1 text-[11px] muted">{c.teacher} · {c.duration}</div>
                    <div className="mt-3"><ProgressBar value={pct} tone={c.tone} label={`${doneCount} من ${c.lessonsCount} درس`} /></div>
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1 text-[11px] font-bold text-amber-500"><Star className="h-3.5 w-3.5 fill-current" /> {c.rating}</span>
                      <button onClick={() => openCourse(c.id)} className="btn-primary !px-3 !py-2 text-xs"><PlayCircle className="h-4 w-4" /> متابعة الدروس</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'progress' && (
        <div className="card-surface p-5">
          <SectionHeader title="ملخص التقدم" subtitle="يُحدّث تلقائياً بعد كل درس ونشطة وامتحان" />
          <div className="space-y-4">
            {COURSES.map((c) => {
              const ids = c.units.flatMap((u) => u.lessons.map((l) => l.id));
              const done = ids.filter((id) => completedLessons.includes(id)).length + Math.max(0, c.completedLessons - ids.length);
              return (
                <div key={c.id} className="flex items-center gap-3">
                  <IconTile icon={<span>{c.coverEmoji}</span>} tone={c.tone} />
                  <div className="flex-1"><ProgressBar value={Math.min(100, Math.round((done / c.lessonsCount) * 100))} tone={c.tone} label={c.title} /></div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-[#FFF7ED] p-4 dark:bg-[#7C2D12]/20"><div className="text-xl font-extrabold text-orange-600">{stars}</div><div className="text-xs font-bold">نجمة متراكمة</div><div className="text-[11px] muted">تُضاف لتقرير ولي الأمر</div></div>
            <div className="rounded-2xl bg-[#ECFDF5] p-4 dark:bg-[#064E3B]/20"><div className="text-xl font-extrabold text-emerald-600">٩٢٪</div><div className="text-xs font-bold">متوسط درجات الامتحانات</div><div className="text-[11px] muted">آخر ٤ اختبارات</div></div>
            <div className="rounded-2xl bg-[#F5F3FF] p-4 dark:bg-[#4C1D95]/20"><div className="text-xl font-extrabold text-violet-600">٧ من ٨</div><div className="text-xs font-bold">حضور السنتر هذا الأسبوع</div><div className="text-[11px] muted">عبر كارنيه QR</div></div>
          </div>
        </div>
      )}

      {tab === 'schedule' && (
        <div className="card-surface p-5">
          <SectionHeader title="الحضور والجدول الأسبوعي" subtitle="يُسجّل حضور السنتر بمسح كارنيه QR" action={<button onClick={() => setView('qr-card')} className="btn-ghost !py-2 text-xs"><QrCode className="h-4 w-4" /> عرض الكارنيه</button>} />
          <div className="space-y-2">
            {[
              ['السبت', '٤:٠٠ م', 'رياضيات · سنتر النور', 'حاضر'],
              ['الأحد', '٥:٠٠ م', 'لغة عربية · سنتر النور', 'حاضر'],
              ['الاثنين', '٤:٠٠ م', 'إنجليزي · أونلاين', 'حاضر'],
              ['الثلاثاء', '٥:٠٠ م', 'رياضيات · سنتر النور', 'متأخر'],
              ['الأربعاء', '٦:٠٠ م', 'نشطة تفاعلية', 'مجدول'],
            ].map(([day, time, what, state]) => (
              <div key={day} className="row-hover flex flex-wrap items-center gap-3 rounded-xl border px-3 py-2.5 text-xs" style={{ borderColor: 'var(--border-soft)' }}>
                <span className="w-16 font-bold">{day}</span><span className="muted">{time}</span><span className="flex-1 font-semibold">{what}</span>
                <Badge tone={state === 'حاضر' ? 'mint' : state === 'متأخر' ? 'apricot' : 'neutral'}>{state}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
