import React, { useState } from 'react';
import { Brain, CheckCircle2, FileText, Send, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { IEP_GOALS } from '../../data/mockData';
import type { IepGoal } from '../../types';
import { Badge, IconTile, ProgressBar, SectionHeader, Tabs } from '../../components/common/UI';

const QUESTIONS = [
  'كم ساعة يقضي طفلك يومياً في القراءة أو الأنشطة التعليمية؟',
  'هل يواجه صعوبة في التركيز أثناء الدروس أو الواجبات؟',
  'كيف تقيّم مهارات النطق والتخاطب لديه مقارنة بأقرانه؟',
  'هل يحب التعلم عبر الألعاب والأنشطة التفاعلية؟',
  'كيف تصف علاقته بالمدرسة والزملاء؟',
  'ما المجال الذي ترغب في تحسينه أولاً خلال الفترة القادمة؟',
];
const OPTIONS = [
  ['أقل من ساعة', 'ساعة إلى ساعتين', 'أكثر من ساعتين'],
  ['نادراً', 'أحياناً', 'باستمرار'],
  ['متقدمة', 'مناسبة لعمره', 'تحتاج دعماً'],
  ['كثيراً', 'بدرجة متوسطة', 'لا يفضّلها'],
  ['إيجابية جداً', 'جيدة', 'تحتاج دعماً'],
  ['المهارات الأكاديمية', 'اللغة والتخاطب', 'السلوك والثقة بالنفس'],
];

export const AssessmentPage: React.FC = () => {
  const { toast, addStars } = useApp();
  const [tab, setTab] = useState('survey');
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [done, setDone] = useState(false);
  const [goals, setGoals] = useState<IepGoal[]>(IEP_GOALS);

  const finish = () => { setDone(true); addStars(20); toast('تم إصدار التقييم المبدئي المجاني وحصلت على ٢٠ نجمة ⭐'); };
  const avg = (goals.reduce((a, g) => a + g.score, 0) / goals.length).toFixed(1);

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <IconTile icon={<Brain className="h-5 w-5" />} tone="violet" size="lg" />
          <div><h1 className="font-display text-lg font-bold">التقييم والبرنامج الفردي (IEP)</h1><div className="text-xs muted">استبيان أولي مجاني لولي الأمر + بنك أهداف إجرائية يُقيّم من ١ إلى ٥</div></div>
        </div>
        <Badge tone="mint">مجاني بالكامل</Badge>
      </div>

      <Tabs active={tab} onChange={setTab} items={[
        { id: 'survey', label: 'الاستبيان المبدئي', icon: <FileText className="h-4 w-4" /> },
        { id: 'goals', label: 'بنك الأهداف والتقرير', icon: <Star className="h-4 w-4" /> },
      ]} />

      {tab === 'survey' && (
        <div className="card-surface mx-auto max-w-2xl p-6">
          {done ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
              <div className="mt-3 font-display text-lg font-bold">شكراً لك! اكتمل الاستبيان المبدئي</div>
              <p className="mt-2 text-xs leading-6 muted">تم حفظ إجاباتك وإعداد ملخص أولي. يوصى بمراجعة الأخصائي لتقييم بنك الأهداف وإصدار الخطة الفردية المعتمدة.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button onClick={() => setTab('goals')} className="btn-primary">انتقل إلى بنك الأهداف</button>
                <button onClick={() => { setStep(0); setAnswers({}); setDone(false); }} className="btn-ghost">إعادة الاستبيان</button>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-4"><ProgressBar value={((step + 1) / QUESTIONS.length) * 100} tone="violet" label={`السؤال ${step + 1} من ${QUESTIONS.length}`} /></div>
              <div className="mb-5 font-body text-base font-bold leading-8">{QUESTIONS[step]}</div>
              <div className="space-y-2">
                {OPTIONS[step].map((o, i) => (
                  <button key={i} onClick={() => setAnswers((a) => ({ ...a, [step]: i }))}
                    className={`row-hover flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-right text-sm font-semibold ${answers[step] === i ? 'border-[#0EA5E9] bg-[#F0F9FF] text-[#0369A1] dark:bg-[#0C4A6E]/30 dark:text-[#7DD3FC]' : ''}`}
                    style={{ borderColor: answers[step] === i ? undefined : 'var(--border-soft)' }}>
                    <span className={`h-4 w-4 rounded-full border-2 ${answers[step] === i ? 'border-[#0EA5E9] bg-[#0EA5E9]' : ''}`} /> {o}
                  </button>
                ))}
              </div>
              <div className="mt-6 flex items-center justify-between">
                <button disabled={step === 0} onClick={() => setStep((s) => s - 1)} className="btn-ghost disabled:opacity-40">السابق</button>
                {step + 1 < QUESTIONS.length ? (
                  <button disabled={answers[step] === undefined} onClick={() => setStep((s) => s + 1)} className="btn-primary">التالي</button>
                ) : (
                  <button disabled={answers[step] === undefined} onClick={finish} className="btn-primary"><Send className="h-4 w-4" /> إصدار التقييم المبدئي</button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'goals' && (
        <div className="card-surface p-5">
          <SectionHeader title="تقييم الأهداف الإجرائية (مقياس ١ – ٥)" subtitle="يُقيّم المدرس أو الأخصائي كل هدف ويصدر تقريراً رقمياً للأسرة" />
          <div className="space-y-3">
            {goals.map((g) => (
              <div key={g.id} className="rounded-xl border p-3.5" style={{ borderColor: 'var(--border-soft)' }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div><Badge tone="violet">{g.domain}</Badge><div className="mt-1.5 text-xs font-bold">{g.goal}</div></div>
                  <div className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} onClick={() => setGoals((gs) => gs.map((x) => x.id === g.id ? { ...x, score: n } : x))}
                      className={`h-8 w-8 rounded-lg text-xs font-extrabold ${g.score === n ? 'bg-[#7C3AED] text-white' : 'row-hover border'}`}
                      style={{ borderColor: g.score === n ? undefined : 'var(--border-soft)' }}>{n}</button>
                  ))}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F5F3FF] p-4 dark:bg-[#4C1D95]/20">
            <div className="text-xs font-bold">المتوسط العام: <span className="text-lg text-violet-600 dark:text-violet-300">{avg} / ٥</span></div>
            <button onClick={() => toast('تم إصدار التقرير الرقمي للخطة الفردية ✓')} className="btn-primary"><FileText className="h-4 w-4" /> إصدار التقرير الرقمي</button>
          </div>
        </div>
      )}
    </div>
  );
};
