import React, { useState } from 'react';
import {
  Activity, AlertTriangle, CheckCircle2, CreditCard, KeyRound, Lock,
  Plus, Shield, ShieldAlert, ShieldCheck, Smartphone, Unplug, Users, Video,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge, IconTile, SectionHeader, Tabs } from '../../components/common/UI';

export const AdminDashboard: React.FC = () => {
  const { students, payments, updatePaymentStatus, codes, addCode, attempts, unbindDevice, toast } = useApp();
  const [tab, setTab] = useState('security');
  const [maxDevices, setMaxDevices] = useState(1);
  const [dailyCheck, setDailyCheck] = useState(true);
  const [drm, setDrm] = useState(true);
  const [watermark, setWatermark] = useState(true);
  const [newCode, setNewCode] = useState('');
  const [codePlan, setCodePlan] = useState('باقة شهر');

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <IconTile icon={<Shield className="h-5 w-5" />} tone="blue" size="lg" />
          <div><h1 className="font-display text-lg font-bold">لوحة المسؤول والأمان</h1><div className="text-xs muted">إدارة الاشتراكات، حماية المحتوى، وربط الأجهزة</div></div>
        </div>
        <Badge tone="mint"><ShieldCheck className="h-3 w-3" /> النظام يعمل بشكل آمن</Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'إجمالي الطلاب', value: '١٢٬٤٠٠', tone: 'blue' as const, icon: <Users className="h-5 w-5" /> },
          { label: 'طلبات معلّقة', value: payments.filter((p) => p.status === 'قيد المراجعة').length, tone: 'apricot' as const, icon: <CreditCard className="h-5 w-5" /> },
          { label: 'محاولات مشبوهة', value: attempts.filter((a) => a.status !== 'مسموح').length, tone: 'pink' as const, icon: <ShieldAlert className="h-5 w-5" /> },
          { label: 'أكواد نشطة', value: codes.filter((c) => c.active).length, tone: 'mint' as const, icon: <KeyRound className="h-5 w-5" /> },
        ].map((s) => <div key={s.label} className="card-surface p-4"><IconTile icon={s.icon} tone={s.tone} size="sm" /><div className="mt-2 font-display text-xl font-extrabold">{s.value}</div><div className="text-xs muted">{s.label}</div></div>)}
      </div>

      <Tabs active={tab} onChange={setTab} items={[
        { id: 'security', label: 'الأجهزة ومحاولات الدخول', icon: <Smartphone className="h-4 w-4" /> },
        { id: 'content', label: 'سياسات حماية المحتوى', icon: <Video className="h-4 w-4" /> },
        { id: 'payments', label: 'مراجعة الإيصالات', icon: <CreditCard className="h-4 w-4" /> },
        { id: 'codes', label: 'أكواد الشحن والتفعيل', icon: <KeyRound className="h-4 w-4" /> },
      ]} />

      {tab === 'security' && (
        <div className="space-y-4">
          <div className="card-surface p-5">
            <SectionHeader title="ربط الأجهزة (Device Binding)" subtitle="تحكّم في عدد الأجهزة المسموحة لكل طالب مع إمكانية فك الربط فوراً" />
            <div className="space-y-2">
              {students.map((s) => (
                <div key={s.id} className="row-hover flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3 py-3 text-xs" style={{ borderColor: 'var(--border-soft)' }}>
                  <div className="flex items-center gap-2.5">
                    <IconTile icon={<Smartphone className="h-4 w-4" />} tone="blue" size="sm" />
                    <div><div className="font-bold">{s.name} <span className="muted">· {s.code}</span></div>
                      <div className="text-[11px] muted">{s.deviceLabel || 'لا يوجد جهاز مرتبط'} {s.deviceId && `(${s.deviceId})`}</div></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={s.deviceId ? 'mint' : 'apricot'}>{s.deviceId ? 'مرتبط' : 'غير مرتبط'}</Badge>
                    {s.deviceId && <button onClick={() => unbindDevice(s.id)} className="btn-ghost !px-2.5 !py-1.5 !text-[11px] !text-rose-600"><Unplug className="h-3.5 w-3.5" /> فك ربط الجهاز</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-5">
            <SectionHeader title="سجل محاولات الدخول" subtitle="رصد الأجهزة غير المألوفة والمحاولات المشبوهة أو المحظورة" />
            <div className="space-y-2">
              {attempts.map((a) => (
                <div key={a.id} className="row-hover flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-xs" style={{ borderColor: 'var(--border-soft)' }}>
                  <div className="flex items-center gap-2.5">
                    {a.status === 'مسموح' ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <AlertTriangle className="h-4 w-4 text-amber-500" />}
                    <div><div className="font-bold">{a.student}</div><div className="text-[11px] muted">{a.device} · {a.governorate} · IP: {a.ip} · {a.time}</div>
                      {a.reason && <div className="text-[11px] text-rose-600 dark:text-rose-300">{a.reason}</div>}</div>
                  </div>
                  <Badge tone={a.status === 'مسموح' ? 'mint' : a.status === 'مشبوه' ? 'apricot' : 'danger'}>{a.status}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'content' && (
        <div className="card-surface p-5">
          <SectionHeader title="سياسات حماية الفيديو والملفات" subtitle="تُطبّق على مستوى السيرفر قبل إرسال أي مقطع للطالب" />
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { label: 'التحقق اليومي من سريان الاشتراك', desc: 'يُرفض البث فور انتهاء الباقة أو فشل التحقق اليومي', value: dailyCheck, set: setDailyCheck, icon: <ShieldCheck className="h-4 w-4" /> },
              { label: 'بنية DRM / EME للبث', desc: 'نقطة ترخيص /api/drm/license جاهزة لـ Widevine و FairPlay', value: drm, set: setDrm, icon: <Lock className="h-4 w-4" /> },
              { label: 'العلامة المائية الديناميكية', desc: 'اسم الطالب + رقمه + كوده + شعار المنصة فوق الفيديو و PDF', value: watermark, set: setWatermark, icon: <Activity className="h-4 w-4" /> },
            ].map((p) => (
              <button key={p.label} onClick={() => p.set(!p.value)} className="row-hover flex items-start gap-3 rounded-2xl border p-4 text-right" style={{ borderColor: 'var(--border-soft)' }}>
                <IconTile icon={p.icon} tone="blue" size="sm" />
                <div className="flex-1"><div className="text-xs font-bold">{p.label}</div><div className="mt-1 text-[11px] muted">{p.desc}</div></div>
                <span className={`relative mt-1 h-5 w-9 shrink-0 rounded-full ${p.value ? 'bg-[#0EA5E9]' : 'bg-slate-300'}`}><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${p.value ? 'left-0.5' : 'left-[18px]'}`} /></span>
              </button>
            ))}
            <div className="rounded-2xl border p-4" style={{ borderColor: 'var(--border-soft)' }}>
              <div className="text-xs font-bold">الحد الأقصى للأجهزة لكل طالب</div>
              <div className="mt-2 flex gap-2">{[1, 2, 3].map((n) => <button key={n} onClick={() => setMaxDevices(n)} className={`h-9 w-9 rounded-xl text-xs font-bold ${maxDevices === n ? 'bg-[#0EA5E9] text-white' : 'row-hover border'}`} style={{ borderColor: maxDevices === n ? undefined : 'var(--border-soft)' }}>{n}</button>)}</div>
              <div className="mt-2 text-[11px] muted">تُطبّق فوراً عند محاولة تسجيل الدخول من جهاز جديد.</div>
            </div>
          </div>
          <button onClick={() => toast('تم حفظ سياسات الأمان وتطبيقها على السيرفر ✓')} className="btn-primary mt-4">حفظ السياسات</button>
        </div>
      )}

      {tab === 'payments' && (
        <div className="space-y-2">
          {payments.map((p) => (
            <div key={p.id} className="card-surface flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
              <div><div className="font-bold">{p.student} · {p.amount} ج.م · {p.plan}</div><div className="text-[11px] muted">{p.method} · {p.senderNumber} · {p.receiptName}</div></div>
              <div className="flex items-center gap-2">
                <Badge tone={p.status === 'مقبول' ? 'mint' : p.status === 'مرفوض' ? 'danger' : 'apricot'}>{p.status}</Badge>
                {p.status === 'قيد المراجعة' && <>
                  <button onClick={() => updatePaymentStatus(p.id, 'مقبول')} className="btn-primary !px-2.5 !py-1.5 !text-[11px]">قبول</button>
                  <button onClick={() => updatePaymentStatus(p.id, 'مرفوض')} className="btn-ghost !px-2.5 !py-1.5 !text-[11px] !text-rose-600">رفض</button>
                </>}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'codes' && (
        <div className="card-surface p-5">
          <SectionHeader title="أكواد الشحن والهدايا" subtitle="أكواد تفعيل فوري للباقات والتجارب المجانية" />
          <div className="mb-4 flex flex-wrap gap-2">
            <input value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder="مثال: MIDAD-MONTH-4821" className="input-field max-w-xs" dir="ltr" />
            <select value={codePlan} onChange={(e) => setCodePlan(e.target.value)} className="input-field !w-auto text-xs"><option>باقة شهر</option><option>باقة 3 شهور</option><option>باقة سنة</option><option>تجربة مجانية يومين</option></select>
            <button onClick={() => { if (!newCode) return toast('أدخل الكود أولاً', 'error'); addCode({ code: newCode.toUpperCase(), plan: codePlan, days: 30, expires: '2027-12-31', active: true }); setNewCode(''); toast('تم إنشاء الكود بنجاح ✓'); }} className="btn-primary"><Plus className="h-4 w-4" /> إنشاء كود</button>
          </div>
          <div className="space-y-2">
            {codes.map((c) => (
              <div key={c.code} className="row-hover flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs" style={{ borderColor: 'var(--border-soft)' }}>
                <div><span className="font-mono font-bold" dir="ltr">{c.code}</span> <span className="muted">· {c.plan} · {c.days} يوم</span></div>
                <Badge tone={c.active ? 'mint' : 'neutral'}>{c.active ? 'نشط' : `مستخدم ${c.usedBy ? `بواسطة ${c.usedBy}` : ''}`}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
