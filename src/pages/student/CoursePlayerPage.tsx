import React, { useMemo, useState } from 'react';
import {
  CheckCircle2, ChevronRight, ClipboardList, FileText, Lock, PlayCircle,
  ShieldCheck, Star, Video,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { COURSES } from '../../data/mockData';
import { Badge, IconTile, ProgressBar, TONE } from '../../components/common/UI';
import { ProtectedVideoPlayer } from '../../components/video/ProtectedVideoPlayer';
import { PdfViewer } from '../../components/video/PdfViewer';

export const CoursePlayerPage: React.FC = () => {
  const { activeCourseId, setActiveCourseId, activeLessonId, setActiveLessonId, completedLessons, completeLesson, setView } = useApp();
  const [pdfOpen, setPdfOpen] = useState(false);
  const course = COURSES.find((c) => c.id === activeCourseId) || COURSES[0];
  const allLessons = useMemo(() => course.units.flatMap((u) => u.lessons), [course]);
  const idx = Math.max(0, allLessons.findIndex((l) => l.id === activeLessonId));
  const lesson = allLessons[idx] || allLessons[0];
  const unit = course.units.find((u) => u.lessons.some((l) => l.id === lesson.id)) || course.units[0];

  const isUnlocked = (id: string) => {
    const i = allLessons.findIndex((l) => l.id === id);
    if (i <= 0) return true;
    const prev = allLessons[i - 1];
    return completedLessons.includes(prev.id);
  };

  const pct = Math.round((allLessons.filter((l) => completedLessons.includes(l.id)).length / allLessons.length) * 100);

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <IconTile icon={<span className="text-xl">{course.coverEmoji}</span>} tone={course.tone} size="lg" />
          <div>
            <h1 className="font-display text-base font-bold">{course.title}</h1>
            <div className="text-xs muted">{course.teacher} · {unit.title}</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={course.tone}>{course.stage}</Badge>
          <select value={course.id} onChange={(e) => { setActiveCourseId(e.target.value); const c = COURSES.find((x) => x.id === e.target.value); if (c) setActiveLessonId(c.units[0].lessons[0].id); }}
            className="input-field !w-auto !py-2 text-xs font-bold" aria-label="اختر الكورس">
            {COURSES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold"><PlayCircle className="h-4 w-4 text-[#0EA5E9]" /> {lesson.title}</div>
            <Badge tone="blue"><ShieldCheck className="h-3 w-3" /> مشاهدة محمية</Badge>
          </div>

          <ProtectedVideoPlayer lesson={lesson} unitTitle={unit.title}
            isCompleted={completedLessons.includes(lesson.id)}
            onComplete={() => {
              completeLesson(lesson.id);
              if (idx + 1 < allLessons.length) setActiveLessonId(allLessons[idx + 1].id);
            }} />

          <div className="card-surface flex flex-wrap items-center gap-2.5 p-4">
            <IconTile icon={<FileText className="h-5 w-5" />} tone="apricot" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold">مرفقات الدرس</div>
              <div className="text-[11px] muted">{lesson.pdfAttachment ? `${lesson.pdfAttachment} · عارض محمي بعلامة مائية` : 'لا توجد مرفقات لهذا الدرس'}</div>
            </div>
            {lesson.pdfAttachment && <button onClick={() => setPdfOpen(true)} className="btn-ghost !py-2 text-xs"><FileText className="h-4 w-4" /> فتح المرفق</button>}
            {lesson.hasQuiz && <button onClick={() => setView('exam')} className="btn-primary !py-2 text-xs"><ClipboardList className="h-4 w-4" /> اختبار الدرس</button>}
          </div>
        </div>

        {/* Curriculum */}
        <aside className="card-surface h-fit p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="font-display text-sm font-bold">محتوى الكورس</div>
            <span className="text-[11px] muted">{allLessons.length} درس</span>
          </div>
          <div className="mb-4"><ProgressBar value={pct} tone={course.tone} label="نسبة الإنجاز" /></div>
          <div className="max-h-[65vh] space-y-4 overflow-y-auto pl-1">
            {course.units.map((u) => (
              <div key={u.id}>
                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#0369A1] dark:text-[#7DD3FC]"><Video className="h-3.5 w-3.5" /> {u.title}</div>
                <div className="space-y-1">
                  {u.lessons.map((l, i) => {
                    const unlocked = isUnlocked(l.id);
                    const done = completedLessons.includes(l.id);
                    const active = l.id === lesson.id;
                    return (
                      <button key={l.id} disabled={!unlocked} onClick={() => setActiveLessonId(l.id)}
                        className={`row-hover flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-right text-xs ${active ? 'bg-[#E0F2FE] font-bold text-[#0369A1] dark:bg-[#0C4A6E]/40 dark:text-[#7DD3FC]' : ''} ${!unlocked ? 'cursor-not-allowed opacity-55' : ''}`}>
                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${done ? 'bg-emerald-100 text-emerald-600' : unlocked ? `${TONE[course.tone].bg} ${TONE[course.tone].fg}` : 'bg-slate-100 text-slate-400 dark:bg-slate-800'}`}>
                          {done ? <CheckCircle2 className="h-4 w-4" /> : unlocked ? <PlayCircle className="h-4 w-4" /> : <Lock className="h-3.5 w-3.5" />}
                        </span>
                        <span className="min-w-0 flex-1 truncate">{i + 1}. {l.title}</span>
                        <span className="text-[10px] muted">{l.durationMin}م</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#FFF7ED] p-2.5 text-[11px] text-[#C2410C] dark:bg-[#7C2D12]/20 dark:text-[#FDBA74]">
            <Star className="h-4 w-4 shrink-0" /> أكمل الدرس لتفتح الدرس التالي وتحصد ١٠ نجوم
          </div>
        </aside>
      </div>

      <PdfViewer open={pdfOpen} onClose={() => setPdfOpen(false)} fileName={lesson.pdfAttachment || 'مرفق الدرس'} />
    </div>
  );
};
