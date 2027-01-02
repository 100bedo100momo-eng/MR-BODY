import React, { useState } from 'react';
import {
  ArrowLeft, Award, Bell, BookOpen, CalendarCheck, Check, CheckCircle2,
  ChevronDown, Clock, CreditCard, Download, FileText, GraduationCap,
  Layers, Lock, MessageCircle, PlayCircle, Send, ShieldCheck, Smartphone,
  Sparkles, Users, Video, Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRAND, DOWNLOAD_PLATFORMS, FAQ, STAGES, waLink } from '../data/mockData';
import { Badge, Eyebrow, IconTile, SectionHeading, TONE } from '../components/common/UI';
import { ParentLookupCard } from '../components/ParentLookupCard';
import { PwaInstallGuide, usePwaInstall } from '../components/help/PwaInstallGuide';

const CENTER_STEPS = [
  { en: 'Quiz', title: 'كويز قبل الحصة', desc: 'كويز أسبوعي مدته ٤٠ دقيقة قبل المحاضرة، بيجهّزك للشرح', icon: <FileText className="h-5 w-5" /> },
  { en: 'Lecture', title: 'المحاضرة', desc: 'محاضرة واحدة في الأسبوع من ٣ لـ ٤ ساعات: شرح مفصل للدرس وكل أفكار المسائل وطرق الحل', icon: <Video className="h-5 w-5" /> },
  { en: 'Assistants', title: 'المساعدين والشيت', desc: 'المساعدين الأكاديميين موجودين قبل الحصة للرد على الأسئلة العلمية، ومعاك Class Sheet للتدريب', icon: <Users className="h-5 w-5" /> },
  { en: 'Exam', title: 'فيديو الواجب وامتحان الشهر', desc: 'فيديو حل الواجب على التطبيق، وتحجز ميعاد امتحان الشهر في السنتر من البروفايل', icon: <CalendarCheck className="h-5 w-5" /> },
];
const ONLINE_STEPS = [
  { en: 'Quiz', title: 'كويز تراكمي بوابة', desc: 'علشان تفتح المحاضرة لازم تحل الكويز التراكمي الأول مسبقاً', icon: <Lock className="h-5 w-5" /> },
  { en: 'Lecture', title: 'فيديوهات مقسّمة', desc: 'المحاضرة فيديوهات مقسمة لأجزاء على التطبيق، متاحة أسبوع كامل (٧ أيام) من يوم الشراء', icon: <PlayCircle className="h-5 w-5" /> },
  { en: 'Class Sheet', title: 'الشيت وفيديو الواجب', desc: 'تطبيق على الشرح بحل عدد كبير من الأسئلة، وفيديو الواجب بخطوات الحل', icon: <BookOpen className="h-5 w-5" /> },
  { en: 'Exam', title: 'امتحان الشهر في السنتر', desc: 'تقدر تحجز ميعاد امتحان الشهر في السنتر أو Zoom workshop من البروفايل', icon: <CalendarCheck className="h-5 w-5" /> },
];

const APP_FEATURES = [
  { title: 'الحضور والدرجات', desc: 'تشوف حضورك ودرجاتك في كل المحاضرات والكويزات والامتحانات أول بأول.', icon: <CheckCircle2 className="h-5 w-5" />, tone: 'blue' as const },
  { title: 'حجز الـ Workshop', desc: 'من البروفايل اختار Workshop Reservation والميعاد المناسب، وفيه Zoom workshop لطلاب الأونلاين.', icon: <Users className="h-5 w-5" />, tone: 'violet' as const },
  { title: 'حجز امتحان الشهر', desc: 'من البروفايل اختار Exam Reservation وحدد ميعادك في السنتر، حتى لو أونلاين.', icon: <CalendarCheck className="h-5 w-5" />, tone: 'cyan' as const },
  { title: 'حجز الكتب والملازم', desc: 'اطلب الملازم من التطبيق وتابع حالة الشحن والاستلام خطوة بخطوة.', icon: <BookOpen className="h-5 w-5" />, tone: 'amber' as const },
  { title: 'إشعارات ولي الأمر', desc: 'ولي الأمر يتابع بالـ ID ويشغّل الإشعارات على أكتر من جهاز: الأب، الأم، أو الكمبيوتر.', icon: <Bell className="h-5 w-5" />, tone: 'mint' as const },
  { title: 'الدفع السهل', desc: 'فوري، Paymob، محافظ إلكترونية، فيزا، أو كوبونات تفعيل فوري.', icon: <Wallet className="h-5 w-5" />, tone: 'rose' as const },
];

const EQ_BACKGROUND = ['ΣF = ma', 'E = ½mv²', 'λ = v / f', '∇·E = ρ/ε₀', 'P = IV', 'Δp = FΔt', 'ω = 2πf', 'V = IR'];

export const LandingPage: React.FC = () => {
  const { setView } = useApp();
  const deferred = usePwaInstall();
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [contact, setContact] = useState({ name: '', phone: '', topic: 'حجز / اشتراك', message: '' });
  const [sent, setSent] = useState(false);

  const jump = (href: string) => document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="space-y-16 pb-10 animate-fadeUp">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0B1220] text-white shadow-float">
        <div className="hero-grid absolute inset-0" />
        <div className="pointer-events-none absolute -left-20 -top-20 h-80 w-80 rounded-full bg-[#2563EB]/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-[#06B6D4]/20 blur-3xl" />
        {EQ_BACKGROUND.map((eq, i) => (
          <span key={eq} className="hero-eq absolute text-[#67E8F9]/[0.07]"
            style={{ top: `${6 + (i * 11) % 82}%`, right: `${4 + (i * 23) % 88}%`, fontSize: `${16 + (i % 3) * 10}px`, transform: `rotate(${(i % 2 ? -1 : 1) * (4 + i)}deg)` }}>
            {eq}
          </span>
        ))}

        <div className="relative grid items-center gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.15fr_.85fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip bg-[#2563EB]/25 text-[#93C5FD] ring-1 ring-[#2563EB]/40"><Sparkles className="h-3.5 w-3.5" /> JOIN US NOW!</span>
              <span className="chip bg-white/10 text-[#67E8F9]">سنتر + أونلاين · ٢٠٢٦–٢٠٢٧</span>
            </div>
            <p className="mt-5 font-display text-sm font-bold tracking-wide text-[#67E8F9]" dir="ltr">Physics Pros · {BRAND.teacherEn}</p>
            <h1 className="mt-1 font-display text-3xl font-extrabold leading-tight sm:text-5xl">
              {BRAND.teacherAr}
            </h1>
            <p className="mt-2 font-display text-lg font-bold text-slate-200 sm:text-xl">Your fav lecture every week</p>
            <p className="mt-4 max-w-2xl text-sm leading-8 text-slate-300 sm:text-base">
              فيزياء تالتة ثانوي في السنتر وأونلاين، وتانية ثانوي بكالوريا · أونلاين. كويز قبل كل محاضرة، وفيديو الواجب على التطبيق، وولي الأمر بيتابع الدرجات برقم الطالب.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={() => jump('#download')} className="btn-cyan !px-6 !py-3"><Download className="h-5 w-5" /> حمّل التطبيق / ابدأ الآن</button>
              <button onClick={() => jump('#parent')} className="rounded-xl border border-white/25 px-5 py-3 text-sm font-bold text-white hover:bg-white/10"><Users className="h-5 w-5 inline ml-1" /> متابعة ولي الأمر</button>
            </div>
            <div className="mt-9 grid max-w-xl grid-cols-3 gap-3 border-t border-white/15 pt-6">
              {[['38min', 'كويز قبل كل محاضرة'], ['3–4hrs', 'شرح في محاضرة السنتر'], ['5apps', 'أندرويد · آيفون · هواوي · ويندوز · ماك']].map(([n, l]) => (
                <div key={n}><div className="font-display text-xl font-extrabold text-[#67E8F9] sm:text-2xl" dir="ltr">{n}</div><div className="mt-0.5 text-[11px] leading-5 text-slate-300">{l}</div></div>
              ))}
            </div>
          </div>

          {/* App preview card */}
          <div className="relative">
            <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between text-[11px] font-bold"><span className="flex items-center gap-1.5 text-[#67E8F9]"><span className="h-2 w-2 rounded-full bg-emerald-400" /> هذا الأسبوع · THIS WEEK</span><span className="text-slate-300">٣٠ ديسمبر – ٦ يناير</span></div>
              <div className="rounded-2xl bg-[#111C33] p-4">
                <div className="flex items-center justify-between gap-2"><Badge tone="cyan">الصف الثالث الثانوي</Badge><span className="text-[10px] text-slate-400">٧ أيام صلاحية</span></div>
                <div className="mt-3 font-display text-base font-extrabold text-white">الشغل والطاقة الحركية</div>
                <div className="mt-1 text-[11px] text-slate-400">محاضرة ٣ – ٤ ساعات · ٣ أجزاء فيديو</div>
                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 rounded-xl bg-emerald-500/15 px-3 py-2 text-[11px] font-bold text-emerald-300"><CheckCircle2 className="h-4 w-4" /> كويز تراكمي ٤٠ دقيقة · اجتزته ✓</div>
                  <div className="flex items-center gap-2 rounded-xl bg-[#2563EB]/20 px-3 py-2 text-[11px] font-bold text-[#93C5FD]"><PlayCircle className="h-4 w-4" /> المحاضرة متاحة الآن · فيديو محمي</div>
                  <div className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-[11px] text-slate-300"><FileText className="h-4 w-4" /> Class Sheet + فيديو الواجب</div>
                </div>
                <button onClick={() => setView('student')} className="btn-cyan mt-4 w-full !py-2.5 text-xs">جرّب بوابة الطالب ←</button>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[10px]">
                <div className="rounded-xl bg-white/10 p-2"><div className="font-extrabold text-[#67E8F9]">٣ / ٣</div><div className="text-slate-300">رصيد تعويض</div></div>
                <div className="rounded-xl bg-white/10 p-2"><div className="font-extrabold text-[#67E8F9]">٢ / ٢</div><div className="text-slate-300">رصيد تمديد</div></div>
                <div className="rounded-xl bg-white/10 p-2"><div className="font-extrabold text-[#67E8F9]">ID</div><div className="text-slate-300">متابعة الأهل</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STAGES */}
      <section id="stages">
        <SectionHeading eyebrow="STAGES" title="المراحل" subtitle="الكورسات الحالية على المنصة لسنة ٢٠٢٦–٢٠٢٧" />
        <div className="grid gap-4 md:grid-cols-2">
          {STAGES.map((s, i) => (
            <div key={s.id} className={`card-surface relative overflow-hidden p-6 ${i === 0 ? 'ring-2 ring-[#2563EB]/30' : ''}`}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <Eyebrow>{s.en}</Eyebrow>
                <Badge tone={i === 0 ? 'blue' : 'cyan'}>{s.mode}</Badge>
              </div>
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-xl font-extrabold">{s.title}</h3>
                {i === 0 && <Badge tone="amber">{s.badge}</Badge>}
              </div>
              <p className="mt-2 text-xs leading-7 muted">{s.note}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {s.bullets.map((b) => <span key={b} className="chip bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#1E3A8A]/30 dark:text-[#93C5FD]"><Check className="h-3 w-3" /> {b}</span>)}
              </div>
              <button onClick={() => setView('student')} className="btn-navy mt-6 !py-2.5 text-xs">شوف المحاضرات على المنصة <ArrowLeft className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      </section>

      {/* THIS WEEK */}
      <section id="week">
        <SectionHeading eyebrow="THIS WEEK" title="محاضرتك كل أسبوع، بنفس النظام" subtitle="نفس الشرح، بطريقتين: تحضر في السنتر، أو تذاكر أونلاين من التطبيق" />
        <div className="grid gap-4 lg:grid-cols-2">
          {[
            { label: 'طلاب السنتر', sub: '3rd SECONDARY · في السنتر', tone: 'blue' as const, icon: <GraduationCap className="h-5 w-5" />, steps: CENTER_STEPS },
            { label: 'طلاب الأونلاين', sub: 'تانية ثانوي بكالوريا · أونلاين', tone: 'cyan' as const, icon: <Smartphone className="h-5 w-5" />, steps: ONLINE_STEPS },
          ].map((col) => (
            <div key={col.label} className="card-surface p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3"><IconTile icon={col.icon} tone={col.tone} size="lg" /><div><div className="font-display text-lg font-extrabold">{col.label}</div><div className="text-[11px] muted" dir="auto">{col.sub}</div></div></div>
                <Badge tone={col.tone}>ONLINE</Badge>
              </div>
              <div className="relative space-y-3 before:absolute before:top-6 before:bottom-6 before:right-5 before:w-0.5 before:bg-[#DBEAFE] dark:before:bg-[#1E3A8A]">
                {col.steps.map((s, idx) => (
                  <div key={s.en} className="relative flex items-start gap-3.5 rounded-2xl border p-3.5" style={{ borderColor: 'var(--border-soft)' }}>
                    <span className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1220] text-[#67E8F9]">{s.icon}</span>
                    <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><span className="text-[10px] font-extrabold tracking-widest text-[#2563EB] dark:text-[#67E8F9]" dir="ltr">0{idx + 1} · {s.en.toUpperCase()}</span></div>
                      <div className="text-sm font-extrabold">{s.title}</div><div className="mt-0.5 text-[11px] leading-6 muted">{s.desc}</div></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0B1220] p-5 text-white">
          <div className="flex items-center gap-3"><IconTile icon={<Sparkles className="h-5 w-5" />} tone="violet" /><div><div className="font-display text-sm font-extrabold">Physics Workshop · BOOK YOUR SPOT NOW</div><div className="text-xs text-slate-300">عندك سؤال؟ احجز Workshop في السنتر، أو Zoom workshop لو أونلاين من البروفايل ← Workshop Reservation</div></div></div>
          <button onClick={() => setView('student')} className="btn-cyan !py-2 text-xs">احجز من التطبيق</button>
        </div>
      </section>

      {/* INSIDE THE APP */}
      <section id="app">
        <SectionHeading eyebrow="INSIDE THE APP" title="كل حاجة في موبايلك" subtitle="انضباط دراسي وخدمة ذاتية من البروفايل.. من غير مكالمات أو انتظار" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {APP_FEATURES.map((f) => (
            <div key={f.title} className="card-surface row-hover flex items-start gap-3.5 p-4">
              <IconTile icon={f.icon} tone={f.tone} />
              <div><div className="font-display text-sm font-extrabold">{f.title}</div><p className="mt-1 text-[11px] leading-6 muted">{f.desc}</p></div>
            </div>
          ))}
        </div>
        <div className="mt-4 card-surface flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-2 text-xs font-bold"><CreditCard className="h-5 w-5 text-[#2563EB]" /> طرق الدفع وتفعيل الكوبونات</div>
          <div className="flex flex-wrap gap-2">{['فوري', 'Paymob', 'محافظ إلكترونية', 'فيزا / بطاقات', 'كوبونات تفعيل فوري'].map((p) => <Badge key={p} tone="neutral">{p}</Badge>)}</div>
        </div>
      </section>

      {/* DOWNLOAD */}
      <section id="download">
        <SectionHeading eyebrow="GET THE APP" title="حمّل التطبيق على أي جهاز" subtitle="تطبيق Physics Pros على الموبايل والكمبيوتر، بنفس حسابك ودرجاتك" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {DOWNLOAD_PLATFORMS.map((p) => (
            <a key={p.name} href={p.url || waLink(`أرغب في رابط تحميل تطبيق Physics Pros على ${p.name}`)} target="_blank" rel="noreferrer"
              className="card-surface row-hover flex flex-col p-4 text-right transition hover:-translate-y-0.5">
              <div className="mb-3 flex items-center justify-between"><span className="text-2xl">{p.icon}</span><span className="text-[10px] font-extrabold tracking-widest muted" dir="ltr">{p.badge}</span></div>
              <div className="font-display text-sm font-extrabold">{p.name}</div>
              <div className="text-[11px] muted">{p.sub}</div>
              <div className={`mt-4 flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-bold ${TONE[p.tone].bg} ${TONE[p.tone].fg}`}><Download className="h-3.5 w-3.5" /> {p.store}</div>
            </a>
          ))}
        </div>
        <div className="mt-4"><PwaInstallGuide deferred={deferred} /></div>
      </section>

      {/* PARENT FOLLOW-UP */}
      <section id="parent"><ParentLookupCard compact /></section>

      {/* FAQ + CONTACT */}
      <section id="faq" className="grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
        <div>
          <SectionHeading eyebrow="FAQ" title="أسئلة شائعة" subtitle="أكتر الأسئلة اللي بتوصلنا، وإجابتها" />
          <div className="space-y-2">
            {FAQ.map((f, i) => (
              <div key={i} className="card-surface overflow-hidden">
                <button onClick={() => setFaqOpen(faqOpen === i ? null : i)} className="row-hover flex w-full items-center justify-between gap-3 p-4 text-right">
                  <span className="text-sm font-extrabold">{f.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 muted transition ${faqOpen === i ? 'rotate-180' : ''}`} />
                </button>
                {faqOpen === i && <div className="border-t px-4 py-3 text-xs leading-7 muted" style={{ borderColor: 'var(--border-soft)' }}>{f.a}</div>}
              </div>
            ))}
          </div>
        </div>
        <div>
          <SectionHeading eyebrow="CONTACT" title="تواصل معانا" subtitle="عندك سؤال عن الحجز أو المنصة أو التطبيق؟" />
          <div className="card-surface p-5">
            {sent ? (
              <div className="py-8 text-center"><CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" /><div className="mt-3 font-display font-bold">تم استلام رسالتك ✓</div><p className="mt-1 text-xs muted">هنرد عليك في أسرع وقت.. أو كلّمنا واتساب مباشرة.</p></div>
            ) : (
              <div className="space-y-3">
                <input value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} placeholder="الاسم" className="input-field" />
                <input value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} placeholder="رقم الهاتف" className="input-field" dir="ltr" />
                <select value={contact.topic} onChange={(e) => setContact({ ...contact, topic: e.target.value })} className="input-field text-xs"><option>حجز / اشتراك</option><option>دعم علمي (مسائل وشرح)</option><option>دعم فني (التطبيق)</option><option>متابعة ولي الأمر</option></select>
                <textarea rows={3} value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} placeholder="اكتب رسالتك..." className="input-field" />
                <button onClick={() => { if (!contact.name || !contact.phone) return; setSent(true); }} className="btn-primary w-full"><Send className="h-4 w-4" /> إرسال الرسالة</button>
              </div>
            )}
            <div className="mt-4 space-y-2 border-t pt-4" style={{ borderColor: 'var(--border-soft)' }}>
              <a href={waLink('مرحباً، عندي استفسار عن Physics Pros')} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"><MessageCircle className="h-4 w-4" /> واتساب {BRAND.whatsappLabel}</a>
              <div className="flex gap-2">
                <a href={BRAND.facebook} target="_blank" rel="noreferrer" className="btn-ghost flex-1 !py-2 text-xs">Facebook · 71K</a>
                <a href={BRAND.instagram} target="_blank" rel="noreferrer" className="btn-ghost flex-1 !py-2 text-xs">Instagram · 17K</a>
              </div>
              <div className="flex items-start gap-2 rounded-xl bg-[#EFF6FF] p-3 text-[11px] leading-6 text-[#1D4ED8] dark:bg-[#1E3A8A]/20 dark:text-[#93C5FD]"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" /> الدعم العلمي للمسائل والشرح غير الدعم الفني للتطبيق والاشتراك.. لكلٍّ فريقه المخصّص.</div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT + FOOTER */}
      <section className="card-surface flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex items-center gap-3"><IconTile icon={<Award className="h-5 w-5" />} tone="navy" size="lg" /><div><Eyebrow>ABOUT</Eyebrow><div className="mt-1 font-display text-base font-extrabold">{BRAND.teacherAr} · {BRAND.name}</div><div className="text-xs muted">مدرس فيزياء للصف الثالث الثانوي وتانية ثانوي بكالوريا · أونلاين</div></div></div>
        <div className="flex flex-wrap gap-2"><Badge tone="blue">3rd SECONDARY · سنتر + أونلاين</Badge><Badge tone="cyan">2nd SECONDARY · أونلاين</Badge></div>
      </section>
      <footer className="border-t pt-6 text-center text-xs muted" style={{ borderColor: 'var(--border-soft)' }}>
        © ٢٠٢٧ {BRAND.name} · {BRAND.teacherAr} · كل الحقوق محفوظة · <span dir="ltr">{BRAND.teacherEn}</span>
      </footer>
    </div>
  );
};
