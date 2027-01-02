import React, { useState } from 'react';
import { CheckCircle2, Play, Sparkles, Star, Trophy, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ACTIVITIES } from '../../data/mockData';
import type { Activity } from '../../types';
import { Badge, IconTile, Modal, SectionHeader, TONE } from '../../components/common/UI';

const DOMAINS = ['الكل', 'أكاديمية', 'اللغة والتخاطب', 'المعرفية', 'السلوك والقيم', 'التأهيل التكنولوجي'] as const;

export const ActivitiesPage: React.FC = () => {
  const { stars, addStars, toast } = useApp();
  const [domain, setDomain] = useState<string>('الكل');
  const [active, setActive] = useState<Activity | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [earned, setEarned] = useState(0);

  const list = domain === 'الكل' ? ACTIVITIES : ACTIVITIES.filter((a) => a.domain === domain);

  const start = (a: Activity) => { setActive(a); setQIndex(0); setChoice(null); setEarned(0); };
  const pick = (i: number) => {
    if (choice !== null) return;
    setChoice(i);
    if (i === active?.questions[qIndex].correctIndex) setEarned((e) => e + 1);
  };
  const next = () => {
    if (!active) return;
    if (qIndex + 1 < active.questions.length) { setQIndex((q) => q + 1); setChoice(null); }
    else {
      const reward = Math.round((earned / active.questions.length) * active.starsReward);
      if (reward > 0) { addStars(reward); toast(`رائع! حصلت على ${reward} نجمة إضافية ⭐`); }
      setActive(null);
    }
  };

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <IconTile icon={<Sparkles className="h-5 w-5" />} tone="apricot" size="lg" />
          <div><h1 className="font-display text-base font-bold">أنشطة وألعاب تفاعلية</h1><div className="text-xs muted">تُسجّل النجوم تلقائياً في تقرير الطالب لولي الأمر</div></div>
        </div>
        <div className="flex items-center gap-2 rounded-2xl bg-[#FFF7ED] px-4 py-2 dark:bg-[#7C2D12]/20">
          <Star className="h-5 w-5 fill-amber-400 text-amber-400" /><span className="font-display text-lg font-extrabold">{stars}</span><span className="text-xs muted">نجمة</span>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {DOMAINS.map((d) => (
          <button key={d} onClick={() => setDomain(d)}
            className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition ${domain === d ? 'bg-[#0F172A] text-white dark:bg-[#0EA5E9]' : 'card-surface muted'}`}>
            {d}
          </button>
        ))}
      </div>

      <SectionHeader title="اختر نشاطك" subtitle={`${list.length} أنشطة متاحة في هذا المجال`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((a) => (
          <div key={a.id} className="card-surface overflow-hidden">
            <div className={`flex items-center justify-between p-4 ${TONE[a.tone].soft}`}>
              <span className="text-3xl">{a.emoji}</span>
              <Badge tone={a.tone}>{a.domain}</Badge>
            </div>
            <div className="p-4">
              <div className="font-display text-sm font-bold">{a.title}</div>
              <p className="mt-1.5 text-xs leading-6 muted">{a.description}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-[11px] muted">
                <span>👶 {a.ageRange}</span><span>·</span><span>🎯 {a.plays.toLocaleString('ar-EG')} لعبة</span>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="flex items-center gap-1 text-xs font-bold text-amber-500"><Star className="h-4 w-4 fill-current" /> حتى {a.starsReward} نجمة</span>
                <button onClick={() => start(a)} className="btn-primary !px-3 !py-2 text-xs"><Play className="h-4 w-4 fill-current" /> العب الآن</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!active} onClose={() => setActive(null)} title={active?.title || ''}>
        {active && (
          <div>
            <div className="mb-3 flex items-center justify-between text-xs">
              <Badge tone={active.tone}>{active.domain}</Badge>
              <span className="muted">السؤال {qIndex + 1} من {active.questions.length}</span>
            </div>
            <div className="mb-4 font-body text-sm font-bold leading-7">{active.questions[qIndex].text}</div>
            <div className="space-y-2">
              {active.questions[qIndex].options.map((opt, i) => {
                const isCorrect = i === active.questions[qIndex].correctIndex;
                const chosen = choice === i;
                return (
                  <button key={i} onClick={() => pick(i)} disabled={choice !== null}
                    className={`row-hover flex w-full items-center gap-2.5 rounded-xl border px-3 py-3 text-right text-sm font-semibold ${chosen && isCorrect ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30' : chosen ? 'border-rose-400 bg-rose-50 text-rose-700 dark:bg-rose-900/30' : ''}`}
                    style={{ borderColor: chosen ? undefined : 'var(--border-soft)' }}>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs dark:bg-slate-800">{['أ', 'ب', 'ج', 'د'][i]}</span>
                    <span className="flex-1">{opt}</span>
                    {chosen && (isCorrect ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <XCircle className="h-5 w-5 text-rose-500" />)}
                  </button>
                );
              })}
            </div>
            {choice !== null && (
              <div className="mt-4 rounded-xl bg-[#F0F9FF] p-3 text-xs leading-6 text-[#0369A1] dark:bg-[#0C4A6E]/20 dark:text-[#7DD3FC]">
                💡 {active.questions[qIndex].explanation}
              </div>
            )}
            <div className="mt-5 flex items-center justify-between">
              <span className="flex items-center gap-1 text-xs font-bold text-amber-500"><Trophy className="h-4 w-4" /> {earned} إجابة صحيحة</span>
              <button onClick={next} disabled={choice === null} className="btn-primary">التالي</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
