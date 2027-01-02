import React, { useEffect, useState } from 'react';
import {
  AlertCircle, CheckCircle2, ClipboardList, Clock, RefreshCw,
  Send, Star, Trophy, XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EXAMS } from '../../data/mockData';
import { Badge, IconTile } from '../../components/common/UI';

export const ExamPage: React.FC = () => {
  const { activeExamId, setActiveExamId, addStars, toast } = useApp();
  const exam = EXAMS.find((e) => e.id === activeExamId) || EXAMS[0];
  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [seconds, setSeconds] = useState(exam.durationMin * 60);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setAnswers({}); setSeconds(exam.durationMin * 60); setSubmitted(false);
  }, [exam]);

  useEffect(() => {
    if (submitted) return;
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [submitted]);

  useEffect(() => { if (seconds === 0 && !submitted) setSubmitted(true); }, [seconds, submitted]);

  const mcqTotal = exam.questions.filter((q) => q.type === 'mcq').reduce((a, q) => a + q.points, 0);
  const score = exam.questions.reduce((sum, q) => {
    if (q.type === 'mcq') return sum + (answers[q.id] === q.correctIndex ? q.points : 0);
    return sum + (String(answers[q.id] || '').trim().length > 15 ? q.points : 0); // essay manual-review placeholder
  }, 0);
  const correctCount = exam.questions.filter((q) => q.type === 'mcq' && answers[q.id] === q.correctIndex).length;
  const mcqCount = exam.questions.filter((q) => q.type === 'mcq').length;
  const submittedOnce = submitted;
  const handleSubmit = () => {
    if (!submittedOnce) {
      setSubmitted(true);
      if (score >= mcqTotal / 2) addStars(25);
      toast('تم تسليم الامتحان، راجع الإجابات الصحيحة والتفسير أدناه 🎉');
    }
  };

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <IconTile icon={<ClipboardList className="h-5 w-5" />} tone="pink" />
          <div><h1 className="font-display text-base font-bold">الامتحانات الإلكترونية</h1><div className="text-xs muted">تصحيح فوري للأسئلة الموضوعية مع شرح الإجابة</div></div>
        </div>
        <select value={exam.id} onChange={(e) => setActiveExamId(e.target.value)} className="input-field !w-auto !py-2 text-xs font-bold" aria-label="اختر الامتحان">
          {EXAMS.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
        </select>
      </div>

      {!submitted ? (
        <>
          <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-4">
            <div><div className="font-display text-sm font-bold">{exam.title}</div><div className="text-xs muted">{exam.questions.length} أسئلة · {exam.course}</div></div>
            <div className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-extrabold tabular-nums ${seconds < 120 ? 'bg-rose-100 text-rose-700' : 'bg-[#E0F2FE] text-[#0369A1] dark:bg-[#0C4A6E]/40 dark:text-[#7DD3FC]'}`}>
              <Clock className="h-4 w-4" /> {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
            </div>
          </div>

          <div className="space-y-3">
            {exam.questions.map((q, i) => (
              <div key={q.id} className="card-surface p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Badge tone={q.type === 'mcq' ? 'blue' : 'violet'}>{q.type === 'mcq' ? 'اختيار من متعدد' : 'مقالي'}</Badge>
                  <Badge>{q.points} درجة</Badge>
                  <span className="text-xs muted">السؤال {i + 1}</span>
                </div>
                <div className="mb-3 font-body text-sm font-semibold leading-7">{q.text}</div>
                {q.type === 'mcq' ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {q.options?.map((opt, oi) => (
                      <button key={oi} onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                        className={`row-hover flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-right text-xs font-semibold ${answers[q.id] === oi ? 'border-[#0EA5E9] bg-[#F0F9FF] text-[#0369A1] dark:bg-[#0C4A6E]/30 dark:text-[#7DD3FC]' : ''}`}
                        style={{ borderColor: answers[q.id] === oi ? undefined : 'var(--border-soft)' }}>
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px]">{['أ', 'ب', 'ج', 'د'][oi]}</span>
                        {opt}
                      </button>
                    ))}
                  </div>
                ) : (
                  <textarea value={String(answers[q.id] || '')} onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                    rows={4} placeholder="اكتب إجابتك هنا..." className="input-field" />
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs muted">أجبت عن {Object.keys(answers).length} من {exam.questions.length} أسئلة</span>
            <button onClick={handleSubmit} className="btn-primary"><Send className="h-4 w-4" /> تسليم الامتحان</button>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="card-surface bg-gradient-to-l from-[#ECFDF5] to-[var(--card-bg)] p-6 text-center dark:from-[#064E3B]/30">
            <Trophy className="mx-auto h-12 w-12 text-amber-500" />
            <div className="mt-2 font-display text-2xl font-extrabold">{score} / {mcqTotal + 4} درجة</div>
            <div className="mt-1 text-sm muted">أجبت بشكل صحيح عن {correctCount} من {mcqCount} أسئلة موضوعية</div>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <Badge tone="mint"><Star className="h-3 w-3" /> +٢٥ نجمة</Badge>
              <Badge tone="blue">الأسئلة المقالية تُراجع يدوياً من المدرس</Badge>
            </div>
            <button onClick={() => { setAnswers({}); setSeconds(exam.durationMin * 60); setSubmitted(false); }} className="btn-ghost mt-4"><RefreshCw className="h-4 w-4" /> إعادة المحاولة</button>
          </div>

          {exam.questions.map((q, i) => {
            const isRight = q.type === 'mcq' && answers[q.id] === q.correctIndex;
            return (
              <div key={q.id} className="card-surface p-4">
                <div className="mb-2 flex items-center gap-2">
                  {q.type === 'mcq' ? (isRight ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <XCircle className="h-5 w-5 text-rose-500" />) : <AlertCircle className="h-5 w-5 text-[#0EA5E9]" />}
                  <span className="text-xs font-bold">السؤال {i + 1} · {q.points} درجة</span>
                </div>
                <div className="mb-2 text-sm font-semibold">{q.text}</div>
                {q.type === 'mcq' && (
                  <div className="flex flex-wrap gap-2 text-xs">
                    <Badge tone={isRight ? 'mint' : 'danger'}>إجابتك: {answers[q.id] !== undefined ? q.options?.[Number(answers[q.id])] : 'لم تُجب'}</Badge>
                    <Badge tone="blue">الإجابة الصحيحة: {q.options?.[q.correctIndex ?? 0]}</Badge>
                  </div>
                )}
                {q.explanation && <div className="mt-3 rounded-xl bg-[#F0F9FF] p-3 text-xs leading-6 text-[#0369A1] dark:bg-[#0C4A6E]/20 dark:text-[#7DD3FC]">💡 التفسير: {q.explanation}</div>}
                {q.type === 'essay' && <div className="mt-2 text-xs muted">إجابتك: {String(answers[q.id] || '—')}</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
