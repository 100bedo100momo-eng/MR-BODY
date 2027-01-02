import React, { useEffect, useRef, useState } from 'react';
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { BRAND, waLink } from '../../data/mockData';

interface Props { open: boolean; onOpenChange: (v: boolean) => void }
interface Message { from: 'bot' | 'user'; text: string; time: string }

const QUICK = [
  { id: 'quiz', label: 'الكويز قبل المحاضرة' },
  { id: 'comp', label: 'تعويض الحصص (٣ مرات)' },
  { id: 'extend', label: 'تمديد الحصة (مرتين)' },
  { id: 'parent', label: 'متابعة ولي الأمر بالـ ID' },
  { id: 'booking', label: 'حجز Workshop / امتحان' },
  { id: 'tech', label: 'دعم فني' },
];
const ANSWERS: Record<string, string> = {
  quiz: 'لازم تحل الكويز التراكمي الأول (٤٠ دقيقة لطلاب السنتر و٣٨ دقيقة للأونلاين) علشان يتفتح لك فيديو المحاضرة. الكويز موجود داخل بوابة الطالب.',
  comp: 'لك ٣ مرات بس سنوياً تعوّض فيها حصة السنتر أونلاين، والرصيد ظاهر في حسابك. بعد ما يخلص الرصيد الحساب بيتحول أونلاين تلقائياً.',
  extend: 'المحاضرة متاحة ٧ أيام من يوم التفعيل، وليك مرتين في السنة تمدّ فيها أي حصة ٢٤ ساعة إضافية من البروفايل.',
  parent: 'اكتب الـ ID بتاع الطالب (مثال PP-3042) في الصفحة الرئيسية أو صفحة «متابعة ولي الأمر» وهتظهر لك الحضور والدرجات فوراً، وتقدر تشغّل الإشعارات على أكتر من جهاز.',
  booking: 'من البروفايل: Workshop Reservation (سنتر أو Zoom)، Exam Reservation (امتحان الشهر في السنتر حتى لطلاب الأونلاين)، و Book Reservation لطلب الملازم.',
  tech: `للدعم الفني ابعت سكرين شوت على واتساب ${BRAND.whatsappLabel}، وهنحلها لك طول أيام الأسبوع. الدعم العلمي للمسائل غير الدعم الفني للتطبيق.`,
};
const now = () => new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

export const QuickHelpBot: React.FC<Props> = ({ open, onOpenChange }) => {
  const [messages, setMessages] = useState<Message[]>([{ from: 'bot', text: 'أهلاً بك في Physics Pros 👋 اسألني عن الكويز، التعويض، الحجز، أو متابعة ولي الأمر، أو كلّمنا واتساب مباشرة.', time: now() }]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, open]);

  const answerFor = (t: string) => {
    const s = t.toLowerCase();
    if (s.includes('كويز') || s.includes('quiz')) return ANSWERS.quiz;
    if (s.includes('تعويض') || s.includes('حضرت') || s.includes('غائب')) return ANSWERS.comp;
    if (s.includes('تمديد') || s.includes('مدد') || s.includes('٢٤') || s.includes('7') || s.includes('٧')) return ANSWERS.extend;
    if (s.includes('id') || s.includes('ولي') || s.includes('أب') || s.includes('أم') || s.includes('إشعار')) return ANSWERS.parent;
    if (s.includes('حجز') || s.includes('وركشوب') || s.includes('workshop') || s.includes('امتحان') || s.includes('ملزم') || s.includes('كتاب')) return ANSWERS.booking;
    return ANSWERS.tech;
  };
  const send = (text: string, key?: string) => {
    if (!text.trim()) return;
    setMessages((m) => [...m, { from: 'user', text, time: now() }]); setInput('');
    setTimeout(() => setMessages((m) => [...m, { from: 'bot', text: key ? ANSWERS[key] : answerFor(text), time: now() }]), 220);
  };

  return (
    <>
      <button type="button" onClick={() => onOpenChange(!open)} aria-label="المساعد الذكي"
        className="fixed bottom-20 right-4 z-[80] flex h-12 items-center gap-2 rounded-2xl bg-[#0B1220] px-3.5 text-white shadow-float hover:scale-105 transition sm:bottom-6 sm:right-6">
        {open ? <X className="h-6 w-6" /> : <><Bot className="h-6 w-6 text-[#67E8F9]" /><span className="hidden text-xs font-bold sm:inline">اسأل Physics Pros</span></>}
      </button>
      {open && (
        <div className="fixed bottom-36 right-3 z-[85] flex w-[min(92vw,350px)] flex-col overflow-hidden rounded-3xl border shadow-float animate-fadeUp sm:bottom-20 sm:right-6"
          style={{ background: 'var(--card-bg)', borderColor: 'var(--border-soft)' }} role="dialog" aria-label="المساعد الذكي">
          <div className="flex items-center gap-2.5 bg-[#0B1220] px-4 py-3 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB]"><Bot className="h-5 w-5" /></span>
            <div className="flex-1"><div className="font-display text-sm font-bold">مساعد Physics Pros</div><div className="flex items-center gap-1 text-[10px] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> رد فوري</div></div>
            <button onClick={() => onOpenChange(false)} className="rounded-lg p-1 hover:bg-white/10" aria-label="إغلاق"><X className="h-4 w-4" /></button>
          </div>
          <div className="flex max-h-72 flex-col gap-2.5 overflow-y-auto p-3">
            {messages.map((m, i) => <div key={i} className={`max-w-[88%] rounded-2xl px-3 py-2 text-xs leading-6 ${m.from === 'bot' ? 'self-start rounded-tr-sm bg-slate-100 dark:bg-slate-800' : 'self-end rounded-tl-sm bg-[#2563EB] text-white'}`}>{m.text}<div className={`mt-1 text-[9px] ${m.from === 'bot' ? 'muted' : 'text-white/70'}`}>{m.time}</div></div>)}
            <div ref={endRef} />
          </div>
          <div className="border-t px-3 py-2.5" style={{ borderColor: 'var(--border-soft)' }}>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {QUICK.map((q) => <button key={q.id} onClick={() => send(q.label, q.id)} className="chip border border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#DBEAFE] dark:border-[#1E3A8A] dark:bg-[#1E3A8A]/30 dark:text-[#93C5FD]"><Sparkles className="h-3 w-3" /> {q.label}</button>)}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-1.5">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="اكتب سؤالك..." className="input-field !py-2 text-xs" />
              <button type="submit" className="btn-primary !px-3" aria-label="إرسال"><Send className="h-4 w-4" /></button>
            </form>
            <a href={waLink('مرحباً، عندي استفسار عن نظام Physics Pros')} target="_blank" rel="noreferrer" className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700"><MessageCircle className="h-4 w-4" /> واتساب {BRAND.whatsappLabel}</a>
          </div>
        </div>
      )}
    </>
  );
};
