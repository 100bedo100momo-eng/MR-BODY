import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Lock, Send, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Lecture } from '../types';
import { Badge, Modal } from './common/UI';

interface Props { lecture: Lecture | null; onClose: () => void }
export const QuizGateModal: React.FC<Props> = ({ lecture, onClose }) => {
  const { quizResults, student, solveQuiz, toast } = useApp();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [seconds, setSeconds] = useState(0);
  const [result, setResult] = useState<{ correct: number; passed: boolean } | null>(null);

  const key = lecture ? `${student.id}:${lecture.id}` : '';
  const saved = quizResults[key];

  useEffect(() => {
    if (!lecture) return;
    setAnswers({}); setResult(null); setSeconds(lecture.quiz.durationMin * 60);
  }, [lecture]);

  useEffect(() => {
    if (!lecture || result || seconds <= 0) return;
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [lecture, result, seconds]);

  if (!lecture) return null;
  const passMark = Math.ceil(lecture.quiz.questions.length * 0.6);
  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const submit = () => {
    const correct = lecture.quiz.questions.filter((q) => answers[q.id] === q.correctIndex).length;
    const passed = solveQuiz(lecture, correct);
    setResult({ correct, passed });
    if (passed) setTimeout(() => onClose(), 900);
    else toast('حاول تاني.. راجع القوانين قبل الكويز', 'info');
  };

  return (
    <Modal open={!!lecture} onClose={onClose} title={lecture.quiz.title} wide>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#0B1220] p-4 text-white">
          <div className="flex items-center gap-2 text-xs font-bold"><Lock className="h-4 w-4 text-[#67E8F9]" /> بوابة الكويز التراكمي: لازم تجتازه علشان يتفتح فيديو المحاضرة</div>
          <div className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold tabular-nums ${seconds < 120 ? 'bg-rose-600' : 'bg-[#2563EB]'}`}><Clock className="h-4 w-4" /> {fmt(seconds)}</div>
        </div>

        {saved?.passed && !result && <Badge tone="mint"><CheckCircle2 className="h-3 w-3" /> اجتزت هذا الكويز من قبل ({saved.score}/{saved.total})</Badge>}

        {lecture.quiz.questions.map((q, i) => (
          <div key={q.id} className="rounded-2xl border p-4" style={{ borderColor: 'var(--border-soft)' }}>
            <div className="mb-3 flex items-center gap-2"><Badge tone="blue">السؤال {i + 1}</Badge><span className="font-body text-sm font-bold">{q.text}</span></div>
            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((o, oi) => (
                <button key={oi} onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                  className={`row-hover flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-right text-xs font-semibold ${answers[q.id] === oi ? '!border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#1E3A8A]/30 dark:text-[#93C5FD]' : ''}`}
                  style={{ borderColor: answers[q.id] === oi ? undefined : 'var(--border-soft)' }}>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px]">{['أ', 'ب', 'ج', 'د'][oi]}</span>{o}
                </button>
              ))}
            </div>
            {result && <div className="mt-3 rounded-xl bg-[#EFF6FF] p-2.5 text-[11px] leading-6 text-[#1D4ED8] dark:bg-[#1E3A8A]/20 dark:text-[#93C5FD]">💡 {q.explanation}</div>}
          </div>
        ))}

        {result && (
          <div className={`flex items-center gap-2 rounded-xl p-3 text-sm font-bold ${result.passed ? 'bg-[#ECFDF5] text-emerald-700 dark:text-emerald-300' : 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300'}`}>
            {result.passed ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
            {result.passed ? `ممتاز! ${result.correct}/${lecture.quiz.questions.length}.. المحاضرة اتفتحت لك الآن 🎉` : `حصلت على ${result.correct}/${lecture.quiz.questions.length}.. عشان تفتح المحاضرة محتاج ${passMark} على الأقل`}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs muted">أجبت عن {Object.keys(answers).length} من {lecture.quiz.questions.length} · درجة النجاح {passMark}</span>
          <div className="flex gap-2">
            {result && !result.passed && <button onClick={() => { setAnswers({}); setResult(null); setSeconds(lecture.quiz.durationMin * 60); }} className="btn-ghost">إعادة الكويز</button>}
            <button onClick={submit} disabled={Object.keys(answers).length < lecture.quiz.questions.length || !!result} className="btn-primary"><Send className="h-4 w-4" /> تسليم الكويز وفتح المحاضرة</button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
