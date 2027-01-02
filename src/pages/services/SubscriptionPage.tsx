import React, { useState } from 'react';
import {
  CheckCircle2, CreditCard, Gift, KeyRound, Landmark, MessageCircle,
  ShieldCheck, Smartphone, Upload, Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SUBSCRIPTION_PLANS, whatsappLink } from '../../data/mockData';
import { Badge, IconTile, SectionHeader, Tabs, TONE } from '../../components/common/UI';

const METHODS = [
  { name: 'فودافون كاش', number: '01012345678', icon: <Smartphone className="h-5 w-5" />, tone: 'pink' as const },
  { name: 'إنستاباي', number: '01012345678', icon: <Wallet className="h-5 w-5" />, tone: 'violet' as const },
  { name: 'أورنج كاش', number: '01212345678', icon: <Smartphone className="h-5 w-5" />, tone: 'apricot' as const },
];

const STEPS = [
  { title: 'إنشاء حساب', desc: 'بيانات الطالب في دقيقة', emoji: '📝', tone: 'blue' as const },
  { title: 'اختيار الباقة', desc: 'يومان / شهر / ٣ شهور / سنة', emoji: '🎯', tone: 'violet' as const },
  { title: 'التحويل ورفع الإيصال', desc: 'فودافون كاش أو إنستاباي', emoji: '📲', tone: 'apricot' as const },
  { title: 'التفعيل وتأكيد واتساب', desc: 'خلال ساعات فقط', emoji: '✅', tone: 'mint' as const },
];

export const SubscriptionPage: React.FC = () => {
  const { student, payments, addPayment, redeemCode, toast } = useApp();
  const [tab, setTab] = useState('transfer');
  const [plan, setPlan] = useState(SUBSCRIPTION_PLANS[1]);
  const [method, setMethod] = useState(METHODS[0]);
  const [sender, setSender] = useState(student.parentPhone);
  const [receipt, setReceipt] = useState('');
  const [code, setCode] = useState('');
  const [codeResult, setCodeResult] = useState<{ ok: boolean; message: string } | null>(null);

  const submitPayment = () => {
    if (!sender || !receipt) return toast('أدخل رقم المحوّل منه وارفع صورة الإيصال أولاً', 'error');
    addPayment({
      id: `PAY-${Math.floor(1100 + Math.random() * 8900)}`,
      student: student.name, phone: student.parentPhone, method: method.name as 'فودافون كاش' | 'إنستاباي' | 'أورنج كاش',
      senderNumber: sender, amount: plan.price, plan: plan.name, receiptName: receipt,
      date: '2027-01-02', status: 'قيد المراجعة',
    });
    setReceipt('');
    toast('تم إرسال طلب التفعيل، سنراجع الإيصال خلال ساعات ونتواصل معك عبر واتساب ✓');
  };

  const tryCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return toast('اكتب الكود السحري أولاً', 'error');
    setCodeResult(redeemCode(code));
  };

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <IconTile icon={<CreditCard className="h-5 w-5" />} tone="mint" size="lg" />
          <div><h1 className="font-display text-lg font-bold">الباقات والاشتراك</h1><div className="text-xs muted">مناسب للسوق المصري · تحويل يدوي أو كود تفعيل فوري</div></div>
        </div>
        <Badge tone="blue"><ShieldCheck className="h-3 w-3" /> بنية جاهزة لفوري والبطاقات البنكية</Badge>
      </div>

      {/* 4 illustrated steps */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <div key={s.title} className="card-surface p-4">
            <div className="mb-2 flex items-center justify-between"><IconTile icon={<span className="text-xl">{s.emoji}</span>} tone={s.tone} /><Badge tone={s.tone}>{i + 1}</Badge></div>
            <div className="text-xs font-bold">{s.title}</div><div className="text-[11px] muted">{s.desc}</div>
          </div>
        ))}
      </div>

      {/* Plans */}
      <SectionHeader title="اختر باقتك" subtitle="ابدأ بتجربة يومين مجانية قبل أي التزام" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SUBSCRIPTION_PLANS.map((p) => (
          <button key={p.id} onClick={() => { setPlan(p); setTab('transfer'); }}
            className={`card-surface p-4 text-right transition ${plan.id === p.id ? '!border-[#0EA5E9] ring-2 ring-[#0EA5E9]/20' : ''}`}>
            <Badge tone={p.tone}>{p.badge}</Badge>
            <div className="mt-2 font-display text-sm font-bold">{p.name}</div>
            <div className="text-[11px] muted">{p.period}</div>
            <div className="mt-2 font-display text-2xl font-extrabold">{p.price === 0 ? 'مجاناً' : `${p.price} ج.م`}</div>
            <div className="mt-1 text-[11px] muted">{p.desc}</div>
          </button>
        ))}
      </div>

      <Tabs active={tab} onChange={setTab} items={[
        { id: 'transfer', label: 'التحويل اليدوي ورفع الإيصال', icon: <Upload className="h-4 w-4" /> },
        { id: 'code', label: 'الكود السحري / أكواد الشحن', icon: <KeyRound className="h-4 w-4" /> },
        { id: 'history', label: 'طلباتي وحالاتها', icon: <CreditCard className="h-4 w-4" /> },
      ]} />

      {tab === 'transfer' && (
        <div className="grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
          <div className="card-surface p-5">
            <SectionHeader title={`تفعيل ${plan.name} · ${plan.price === 0 ? 'مجاناً' : `${plan.price} ج.م`}`} subtitle="اختر وسيلة التحويل ثم ارفع صورة إيصال التحويل" />
            <div className="mb-4 grid gap-2 sm:grid-cols-3">
              {METHODS.map((m) => (
                <button key={m.name} onClick={() => setMethod(m)}
                  className={`row-hover rounded-xl border p-3 text-right ${method.name === m.name ? '!border-[#0EA5E9] bg-[#F0F9FF] dark:bg-[#0C4A6E]/30' : ''}`}
                  style={{ borderColor: method.name === m.name ? undefined : 'var(--border-soft)' }}>
                  <IconTile icon={m.icon} tone={m.tone} size="sm" />
                  <div className="mt-2 text-xs font-bold">{m.name}</div>
                  <div className="text-[10px] muted" dir="ltr">{m.number}</div>
                </button>
              ))}
            </div>
            <label className="mb-1 block text-xs font-bold">رقم المحوّل منه</label>
            <input value={sender} onChange={(e) => setSender(e.target.value)} className="input-field mb-3" dir="ltr" placeholder="01xxxxxxxxx" />
            <label className="mb-1 block text-xs font-bold">صورة إيصال التحويل</label>
            <label className="flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border-2 border-dashed p-5 text-center" style={{ borderColor: 'var(--border-soft)' }}>
              <Upload className="h-7 w-7 text-[#0EA5E9]" />
              <span className="text-xs font-bold">{receipt || 'اضغط لرفع صورة الإيصال (JPG / PNG / PDF)'}</span>
              <span className="text-[10px] muted">أو التقط صورة مباشرة بالكاميرا</span>
              <input type="file" accept="image/*,.pdf" capture="environment" className="hidden" onChange={(e) => setReceipt(e.target.files?.[0]?.name || 'إيصال_التحويل.jpg')} />
            </label>
            <button onClick={submitPayment} className="btn-primary mt-4 w-full"><CheckCircle2 className="h-4 w-4" /> إرسال طلب التفعيل</button>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] muted">
              <span>تُراجع الإيصالات يومياً من ٩ صباحاً حتى ٩ مساءً</span>
              <a href={whatsappLink('أرسلت إيصال تحويل عبر منصة مِداد وأرغب في تأكيد التفعيل')} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-bold text-emerald-600"><MessageCircle className="h-3.5 w-3.5" /> متابعة واتساب</a>
            </div>
          </div>

          <div className="space-y-3">
            <div className="card-surface p-5">
              <IconTile icon={<Landmark className="h-5 w-5" />} tone="blue" />
              <div className="mt-3 font-display text-sm font-bold">بوابات الدفع الإلكتروني (جاهزة للربط)</div>
              <p className="mt-1 text-xs leading-6 muted">البنية جاهزة لإضافة فوري، المحافظ الإلكترونية، والبطاقات البنكية عبر مزوّد خدمة مصرى معتمد (Paymob / Fawry / Kashier) دون تغيير واجهة الطالب.</p>
              <div className="mt-3 flex flex-wrap gap-1.5">{['Fawry', 'Paymob', 'InstaPay', 'Vodafone Cash', 'Cards'].map((g) => <Badge key={g}>{g}</Badge>)}</div>
            </div>
            <div className="card-surface bg-[#FFF7ED] p-5 dark:bg-[#7C2D12]/20">
              <IconTile icon={<Gift className="h-5 w-5" />} tone="apricot" />
              <div className="mt-3 font-display text-sm font-bold">معك كود هدية؟</div>
              <p className="mt-1 text-xs leading-6 muted">فعّل فوراً بلا انتظار مراجعة الإيصال. جرّب <span className="font-mono font-bold" dir="ltr">MIDAD-2DAYS-7482</span> لتجربة يومين مجاناً.</p>
              <button onClick={() => setTab('code')} className="btn-ghost mt-3 !py-2 text-xs">تفعيل كود الآن</button>
            </div>
          </div>
        </div>
      )}

      {tab === 'code' && (
        <div className="card-surface mx-auto max-w-lg p-6">
          <IconTile icon={<KeyRound className="h-5 w-5" />} tone="violet" size="lg" />
          <div className="mt-3 font-display text-base font-bold">تفعيل الكود السحري</div>
          <p className="mt-1 text-xs muted">أدخل كود الهدية أو كود الشحن أو كود التجربة المجانية لتُفعّل باقتك فوراً.</p>
          <form onSubmit={tryCode} className="mt-4 flex gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="MIDAD-XXXX-0000" className="input-field font-mono" dir="ltr" />
            <button type="submit" className="btn-primary shrink-0">تفعيل</button>
          </form>
          {codeResult && <div className={`mt-3 rounded-xl p-3 text-xs font-bold ${codeResult.ok ? 'bg-[#ECFDF5] text-emerald-700 dark:bg-[#064E3B]/30 dark:text-emerald-300' : 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300'}`}>{codeResult.message}</div>}
          <div className="mt-4 rounded-xl bg-[#F0F9FF] p-3 text-[11px] leading-6 text-[#0369A1] dark:bg-[#0C4A6E]/20 dark:text-[#7DD3FC]">
            أكواد تجريبية متاحة: <span className="font-mono font-bold" dir="ltr">MIDAD-2DAYS-7482</span> · <span className="font-mono font-bold" dir="ltr">GIFT-NOUR-1122</span>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-2">
          {payments.map((p) => (
            <div key={p.id} className="card-surface flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
              <div><div className="font-bold">{p.plan} · {p.amount} ج.م</div><div className="text-[11px] muted">{p.method} · {p.senderNumber} · {p.date} · {p.id}</div></div>
              <Badge tone={p.status === 'مقبول' ? 'mint' : p.status === 'مرفوض' ? 'danger' : 'apricot'}>{p.status}</Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
