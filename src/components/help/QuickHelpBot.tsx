import React, { useEffect, useRef, useState } from 'react';
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { whatsappLink } from '../../data/mockData';

interface Props { open: boolean; onOpenChange: (v: boolean) => void }

interface Message { from: 'bot' | 'user'; text: string; time: string }

const QUICK = [
  { id: 'about', label: 'عن المنصة' },
  { id: 'programs', label: 'البرامج والكورسات' },
  { id: 'assessment', label: 'التقييم والخطة الفردية' },
  { id: 'payment', label: 'الاشتراك والدفع' },
  { id: 'code', label: 'الكود السحري' },
  { id: 'support', label: 'الدعم الفني' },
];

const ANSWERS: Record<string, string> = {
  about: 'مِداد منصة تعليمية مصرية تجمع الكورسات المحمية، الأنشطة التفاعلية، التقييم الفردي، ومتابعة ولي الأمر في مكان واحد، وتعمل على الموبايل والكمبيوتر.',
  programs: 'لدينا كورسات المراحل الابتدائية والإعدادية، أنشطة تفاعلية في ٥ مجالات، دورات تدريبية بشهادات PDF، ودليل مدرسين وأخصائيين حسب المحافظة.',
  assessment: 'ابدأ بالاستبيان المبدئي المجاني لولي الأمر، ثم يقيّم الأخصائي كل هدف في بنك الأهداف من ١ إلى ٥ ويصدر تقريراً رقمياً وخطة فردية واضحة.',
  payment: 'اختر الباقة المناسبة (يومان تجريبية / شهر / ٣ شهور / سنة)، ثم حوّل عبر فودافون كاش أو إنستاباي أو أورنج كاش وارفع صورة الإيصال، ويتم التفعيل خلال ساعات مع تأكيد واتساب.',
  code: 'من صفحة «الباقات والاشتراك» اكتب الكود السحري في خانة التفعيل الفوري. يمكنك تجربة الكود: MIDAD-2DAYS-7482 للحصول على يومين مجاناً.',
  support: 'فريق الدعم متاح يومياً من ٩ صباحاً حتى ٩ مساءً. اضغط زر واتساب أدناه للتواصل المباشر مع أحد المساعدين.',
};

const now = () => new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

export const QuickHelpBot: React.FC<Props> = ({ open, onOpenChange }) => {
  const [messages, setMessages] = useState<Message[]>([
    { from: 'bot', text: 'أهلاً بك في مِداد 👋 اختر أحد الأسئلة السريعة وأنا أجيبك فوراً، أو تواصل معنا عبر واتساب.', time: now() },
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, open]);

  const answerFor = (text: string) => {
    const t = text.toLowerCase();
    if (t.includes('كود') || t.includes('سحري') || t.includes('تفعيل')) return ANSWERS.code;
    if (t.includes('دفع') || t.includes('اشتراك') || t.includes('باقة') || t.includes('فودافون') || t.includes('انستاباي')) return ANSWERS.payment;
    if (t.includes('تقييم') || t.includes('خطة') || t.includes('فردي') || t.includes('iep')) return ANSWERS.assessment;
    if (t.includes('كورس') || t.includes('برنامج') || t.includes('دورة') || t.includes('أخصائي')) return ANSWERS.programs;
    if (t.includes('دعم') || t.includes('مساعدة') || t.includes('مشكلة')) return ANSWERS.support;
    return ANSWERS.about;
  };

  const send = (text: string, key?: string) => {
    if (!text.trim()) return;
    setMessages((m) => [...m, { from: 'user', text, time: now() }]);
    setInput('');
    setTimeout(() => {
      setMessages((m) => [...m, { from: 'bot', text: key ? ANSWERS[key] : answerFor(text), time: now() }]);
    }, 260);
  };

  return (
    <>
      <button type="button" onClick={() => onOpenChange(!open)} aria-label="المساعد الذكي"
        className="fixed bottom-20 right-4 z-[80] flex h-12 items-center gap-2 rounded-2xl bg-gradient-to-l from-[#0EA5E9] to-[#0284C7] px-3.5 text-white shadow-float transition hover:scale-105 sm:bottom-6 sm:right-6">
        {open ? <X className="h-6 w-6" /> : <><Bot className="h-6 w-6" /><span className="hidden text-xs font-bold sm:inline">مساعد مِداد</span></>}
      </button>

      {open && (
        <div className="fixed bottom-36 right-3 z-[85] flex w-[min(92vw,350px)] flex-col overflow-hidden rounded-3xl border shadow-float animate-fadeUp sm:bottom-20 sm:right-6"
          style={{ background: 'var(--card-bg)', borderColor: 'var(--border-soft)' }} role="dialog" aria-label="المساعد الذكي">
          <div className="flex items-center gap-2.5 bg-[#0F172A] px-4 py-3 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0EA5E9]"><Bot className="h-5 w-5" /></span>
            <div className="flex-1">
              <div className="font-display text-sm font-bold">مساعد مِداد الذكي</div>
              <div className="flex items-center gap-1 text-[10px] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> متاح الآن للرد الفوري</div>
            </div>
            <button onClick={() => onOpenChange(false)} className="rounded-lg p-1 hover:bg-white/10" aria-label="إغلاق"><X className="h-4 w-4" /></button>
          </div>

          <div className="flex max-h-72 flex-col gap-2.5 overflow-y-auto p-3">
            {messages.map((m, i) => (
              <div key={i} className={`max-w-[88%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${m.from === 'bot' ? 'self-start rounded-tr-sm bg-slate-100 dark:bg-slate-800' : 'self-end rounded-tl-sm bg-[#0EA5E9] text-white'}`}>
                {m.text}
                <div className={`mt-1 text-[9px] ${m.from === 'bot' ? 'muted' : 'text-white/70'}`}>{m.time}</div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div className="border-t px-3 py-2.5" style={{ borderColor: 'var(--border-soft)' }}>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {QUICK.map((q) => (
                <button key={q.id} onClick={() => send(q.label, q.id)} className="chip border border-[#BAE6FD] bg-[#F0F9FF] text-[#0369A1] hover:bg-[#E0F2FE] dark:border-[#0C4A6E] dark:bg-[#0C4A6E]/30 dark:text-[#7DD3FC]">
                  <Sparkles className="h-3 w-3" /> {q.label}
                </button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-1.5">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="اكتب سؤالك هنا..." className="input-field !py-2 text-xs" />
              <button type="submit" className="btn-primary !px-3" aria-label="إرسال"><Send className="h-4 w-4" /></button>
            </form>
            <a href={whatsappLink('مرحباً، أحتاج مساعدة بخصوص منصة مِداد')} target="_blank" rel="noreferrer"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700">
              <MessageCircle className="h-4 w-4" /> تواصل مباشر عبر واتساب
            </a>
          </div>
        </div>
      )}
    </>
  );
};
