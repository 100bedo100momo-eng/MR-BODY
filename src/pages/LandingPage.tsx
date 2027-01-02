import React, { useState } from 'react';
import {
  ArrowLeft, Award, Brain, CheckCircle2, CreditCard, GraduationCap,
  HeartHandshake, Lock, MessageCircle, QrCode, ShieldCheck, Smartphone,
  Sparkles, Star, UserCheck, Users, Video,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_META, SUBSCRIPTION_PLANS, whatsappLink } from '../data/mockData';
import { Badge, IconTile, SectionHeader, Tabs } from '../components/common/UI';
import { PwaInstallGuide, usePwaInstall } from '../components/help/PwaInstallGuide';

const ROLE_ICONS = [GraduationCap, Users, Award, Sparkles, CreditCard, HeartHandshake];

const STEPS = [
  { n: '١', title: 'أنشئ حسابك', desc: 'سجّل بيانات الطالب أو ولي الأمر في أقل من دقيقة', emoji: '📝', tone: 'blue' as const },
  { n: '٢', title: 'اختر الباقة', desc: 'يومان تجريبية، شهر، ٣ شهور أو سنة بأسعار مناسبة', emoji: '🎯', tone: 'violet' as const },
  { n: '٣', title: 'التحويل ورفع الإيصال', desc: 'فودافون كاش / إنستاباي / أورنج كاش مع صورة الإيصال', emoji: '📲', tone: 'apricot' as const },
  { n: '٤', title: 'التفعيل وتأكيد واتساب', desc: 'نراجع الإيصال خلال ساعات ونفعّل حسابك ونتواصل معك', emoji: '✅', tone: 'mint' as const },
];

const SERVICE_PILLS = [
  { title: 'أنشطة وألعاب تفاعلية', desc: '٥ مجالات تربوية مع نجوم تُسجّل في تقرير الطالب', icon: <Sparkles className="h-5 w-5" />, tone: 'apricot' as const, view: 'activities' as const },
  { title: 'تقييم وخطة فردية', desc: 'استبيان مجاني وبنك أهداف يُقيّم من ١ إلى ٥', icon: <Brain className="h-5 w-5" />, tone: 'violet' as const, view: 'assessment' as const },
  { title: 'دليل الأخصائيين', desc: 'ابحث حسب التخصص والمحافظة مع ملف مهني وتقييمات', icon: <UserCheck className="h-5 w-5" />, tone: 'blue' as const, view: 'directory' as const },
  { title: 'استشارات أسرية', desc: 'حجز سريع عبر المنصة أو واتساب لكل محافظة', icon: <HeartHandshake className="h-5 w-5" />, tone: 'pink' as const, view: 'consultations' as const },
  { title: 'دورات بشهادات PDF', desc: 'للمدرسين والأخصائيين وأولياء الأمور', icon: <Award className="h-5 w-5" />, tone: 'mint' as const, view: 'training' as const },
  { title: 'كارنيه QR والحضور', desc: 'مسح حضور السنتر بالكاميرا وتقرير موحّد للأسرة', icon: <QrCode className="h-5 w-5" />, tone: 'blue' as const, view: 'qr-card' as const },
];

export const LandingPage: React.FC = () => {
  const { enterRole, setView } = useApp();
  const [tab, setTab] = useState('services');
  const deferred = usePwaInstall();

  return (
    <div className="space-y-10 animate-fadeUp">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-[#0F172A] via-[#133152] to-[#0369A1] p-6 text-white shadow-float sm:p-10">
        <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-[#0EA5E9]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-10 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.25fr_.75fr]">
          <div>
            <span className="chip bg-white/15 text-white backdrop-blur-sm"><Sparkles className="h-3.5 w-3.5" /> منصة تعليمية مصرية شاملة · RTL</span>
            <h1 className="mt-4 font-display text-2xl font-extrabold leading-snug sm:text-4xl">
              تعلّم بثقة… <span className="text-[#7DD3FC]">وتابع نمو طفلك خطوة بخطوة</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">
              من الكورسات المحمية والامتحانات إلى الأنشطة التفاعلية والتقييم الفردي والاستشارات الأسرية — كل ما تحتاجه أسرتك ومدرستك في منصة واحدة سهلة على الموبايل.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <a href="#gateways" className="btn-primary !bg-white !text-[#0F172A] hover:!bg-slate-100"><Users className="h-4 w-4" /> اختر بوابتك الآن</a>
              <button onClick={() => setView('subscription')} className="rounded-xl border border-white/30 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/10"><CreditCard className="h-4 w-4 inline ml-1" /> الباقات والاشتراك</button>
            </div>
            <div className="mt-7 grid grid-cols-3 gap-3 border-t border-white/15 pt-5">
              {[['+١٢٬٤٠٠', 'طالب وطالبة'], ['+٣٨٠', 'مدرس وأخصائي'], ['٩٨٪', 'رضا أولياء الأمور']].map(([n, l]) => (
                <div key={l}><div className="font-display text-lg font-extrabold sm:text-2xl">{n}</div><div className="text-[11px] text-slate-300">{l}</div></div>
              ))}
            </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-md">
              <div className="mb-4 flex items-center gap-2 text-xs font-bold"><Video className="h-4 w-4 text-[#7DD3FC]" /> درس محمي بعلامة مائية ديناميكية</div>
              <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#0B1324]">
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0EA5E9]"><PlayIcon /></span>
                  <span className="text-xs font-bold">الرياضيات · الأعداد والعمليات</span>
                  <span className="text-[10px] text-slate-400">HLS · 360p / 480p / 720p · رابط موقّع</span>
                </div>
                <div className="watermark-field">
                  <span className="watermark-item tiled !top-[22%] !right-[-5%]">مِداد · يوسف أحمد · 01023456789</span>
                  <span className="watermark-item tiled !top-[62%] !right-[15%]">مِداد · يوسف أحمد · 01023456789</span>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-[11px] text-slate-200">
                <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-emerald-300" /> ربط جهاز + تحقق يومي</span>
                <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 text-amber-300" /> ٢٤٨ نجمة هذا الشهر</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PwaInstallGuide deferred={deferred} />

      {/* Role gateways */}
      <section id="gateways">
        <SectionHeader title="من أنت؟" subtitle="اختر بوابتك لتظهر لك فقط الخدمات والأدوات التي تخصّك" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ROLE_META.map((r, i) => {
            const Icon = ROLE_ICONS[i];
            return (
              <button key={r.id} onClick={() => enterRole(r.id)}
                className="card-surface row-hover group flex items-center gap-3.5 p-4 text-right">
                <IconTile icon={<Icon className="h-5 w-5" />} tone={r.tone} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="font-display text-sm font-bold">{r.title}</div>
                  <div className="mt-0.5 text-[11px] leading-5 muted">{r.subtitle}</div>
                </div>
                <ArrowLeft className="h-4 w-4 shrink-0 muted transition group-hover:-translate-x-1 group-hover:text-[#0EA5E9]" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Tabbed light homepage content */}
      <section>
        <Tabs active={tab} onChange={setTab} className="mb-5" items={[
          { id: 'services', label: 'خدمات المنصة', icon: <Sparkles className="h-4 w-4" /> },
          { id: 'steps', label: 'خطوات الاشتراك', icon: <CreditCard className="h-4 w-4" /> },
          { id: 'security', label: 'الأمان وحماية المحتوى', icon: <ShieldCheck className="h-4 w-4" /> },
          { id: 'plans', label: 'الباقات', icon: <Smartphone className="h-4 w-4" /> },
        ]} />

        {tab === 'services' && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_PILLS.map((s) => (
              <button key={s.title} onClick={() => setView(s.view)} className="card-surface row-hover flex items-start gap-3 p-4 text-right">
                <IconTile icon={s.icon} tone={s.tone} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold">{s.title}</div>
                  <div className="mt-1 text-[11px] leading-5 muted">{s.desc}</div>
                </div>
                <ArrowLeft className="h-4 w-4 shrink-0 muted" />
              </button>
            ))}
          </div>
        )}

        {tab === 'steps' && (
          <div className="card-surface p-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s) => (
                <div key={s.n} className="relative rounded-2xl border p-4" style={{ borderColor: 'var(--border-soft)' }}>
                  <div className="mb-3 flex items-center justify-between">
                    <IconTile icon={<span className="text-xl">{s.emoji}</span>} tone={s.tone} />
                    <Badge tone={s.tone}>الخطوة {s.n}</Badge>
                  </div>
                  <div className="font-display text-sm font-bold">{s.title}</div>
                  <p className="mt-1 text-[11px] leading-5 muted">{s.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4" style={{ borderColor: 'var(--border-soft)' }}>
              <div className="text-xs muted">لديك كود هدية أو تجربة؟ فعّله فوراً من صفحة الاشتراك بلا انتظار.</div>
              <div className="flex gap-2">
                <button onClick={() => setView('subscription')} className="btn-primary"><CreditCard className="h-4 w-4" /> ابدأ الاشتراك</button>
                <a href={whatsappLink('أرغب في الاستفسار عن خطوات الاشتراك في منصة مِداد')} target="_blank" rel="noreferrer" className="btn-ghost"><MessageCircle className="h-4 w-4 text-emerald-600" /> استفسار واتساب</a>
              </div>
            </div>
          </div>
        )}

        {tab === 'security' && (
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: <Lock className="h-5 w-5" />, tone: 'blue' as const, title: 'بث HLS بروابط موقّعة ومؤقتة', desc: 'التحقق من اشتراك الطالب على السيرفر قبل إرسال أي مقطع، مع بنية جاهزة لـ DRM / EME ومقاومة IDM و yt-dlp.' },
              { icon: <ShieldCheck className="h-5 w-5" />, tone: 'violet' as const, title: 'علامة مائية متحركة ببيانات الطالب', desc: 'اسم الطالب ورقمه وكوده تتحرك عشوائياً فوق الفيديو وملفات PDF لتحديد مصدر أي تسريب.' },
              { icon: <Smartphone className="h-5 w-5" />, tone: 'mint' as const, title: 'تقييد الأجهزة والتحقق اليومي', desc: 'ربط الحساب بجهاز محدد يضبطه الأدمن، مع سجل محاولات الدخول المشبوهة وزر فك الربط.' },
              { icon: <CheckCircle2 className="h-5 w-5" />, tone: 'apricot' as const, title: 'حماية الواجهة والملفات', desc: 'تعطيل النقر الأيمن وعرض المرفقات داخل عارض مدمج محمي بعلامة مائية.' },
            ].map((s) => (
              <div key={s.title} className="card-surface flex gap-3.5 p-4">
                <IconTile icon={s.icon} tone={s.tone} />
                <div><div className="text-sm font-bold">{s.title}</div><p className="mt-1 text-xs leading-6 muted">{s.desc}</p></div>
              </div>
            ))}
          </div>
        )}

        {tab === 'plans' && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SUBSCRIPTION_PLANS.map((p) => (
              <div key={p.id} className="card-surface flex flex-col p-4">
                <Badge tone={p.tone} className="self-start">{p.badge}</Badge>
                <div className="mt-3 font-display text-base font-bold">{p.name}</div>
                <div className="mt-1 text-xs muted">{p.period}</div>
                <div className="mt-3 font-display text-2xl font-extrabold">{p.price === 0 ? 'مجاناً' : `${p.price} ج.م`}</div>
                <p className="mt-2 flex-1 text-[11px] leading-5 muted">{p.desc}</p>
                <button onClick={() => setView('subscription')} className="btn-primary mt-4 w-full !py-2 text-xs">اختر الباقة</button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bottom CTA */}
      <section className="card-surface flex flex-wrap items-center justify-between gap-4 bg-gradient-to-l from-[#F0F9FF] to-white p-5 dark:from-[#0C4A6E]/20 dark:to-[var(--card-bg)]">
        <div className="flex items-center gap-3">
          <IconTile icon={<HeartHandshake className="h-5 w-5" />} tone="mint" size="lg" />
          <div>
            <div className="font-display text-sm font-bold">ليس لديك القدرة على الاشتراك؟</div>
            <div className="text-xs muted">صندوق الدعم المجتمعي يوفّر مقاعد ومنحاً بسرية تامة وكرامة كاملة.</div>
          </div>
        </div>
        <button onClick={() => enterRole('support')} className="btn-navy">اطلب منحة بسرية</button>
      </section>
    </div>
  );
};

const PlayIcon = () => <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white"><path d="M8 5v14l11-7z" /></svg>;
