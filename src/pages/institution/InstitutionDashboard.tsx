import React, { useState } from 'react';
import {
  Building2, CheckCircle2, FileBarChart2, Handshake, Plus, Users, UserPlus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge, IconTile, SectionHeader, Tabs, TONE } from '../../components/common/UI';

const PACKAGES = [
  { name: 'باقة صغيرة', seats: 'حتى ٥٠ طالب', price: '٤٬٥٠٠ ج.م / شهر', tone: 'blue' as const },
  { name: 'باقة متوسطة', seats: '٥١ – ٢٠٠ طالب', price: '١٤٬٠٠٠ ج.م / شهر', tone: 'violet' as const },
  { name: 'باقة مؤسسات', seats: 'أكثر من ٢٠٠ طالب', price: 'عرض سعر مخصّص', tone: 'apricot' as const },
];

export const InstitutionDashboard: React.FC = () => {
  const { toast } = useApp();
  const [tab, setTab] = useState('overview');
  const [staff, setStaff] = useState([
    { name: 'أ. محمود عبد الرحمن', role: 'مدرس رياضيات', status: 'نشط' },
    { name: 'أ. سارة إبراهيم', role: 'مدرسة عربي', status: 'نشط' },
    { name: 'أ. إيمان سمير', role: 'مساعد إداري', status: 'نشط' },
  ]);
  const [newStaff, setNewStaff] = useState('');
  const [newRole, setNewRole] = useState('مدرس');

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <IconTile icon={<Building2 className="h-5 w-5" />} tone="apricot" size="lg" />
          <div><h1 className="font-display text-lg font-bold">سنتر النور – العبور</h1><div className="text-xs muted">حساب مؤسسي · القليوبية · ١٤٢ طالباً مسجّلاً</div></div>
        </div>
        <Badge tone="mint"><CheckCircle2 className="h-3 w-3" /> شراكة رسمية سارية</Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'عدد الطلاب', value: '١٤٢', tone: 'blue' as const, icon: <Users className="h-5 w-5" /> },
          { label: 'فريق العمل', value: `${staff.length}`, tone: 'violet' as const, icon: <UserPlus className="h-5 w-5" /> },
          { label: 'نسبة الحضور', value: '٩١٪', tone: 'mint' as const, icon: <CheckCircle2 className="h-5 w-5" /> },
          { label: 'متوسط الدرجات', value: '٨٦٪', tone: 'apricot' as const, icon: <FileBarChart2 className="h-5 w-5" /> },
        ].map((s) => <div key={s.label} className="card-surface p-4"><IconTile icon={s.icon} tone={s.tone} size="sm" /><div className="mt-2 font-display text-xl font-extrabold">{s.value}</div><div className="text-xs muted">{s.label}</div></div>)}
      </div>

      <Tabs active={tab} onChange={setTab} items={[
        { id: 'overview', label: 'الباقات والتقارير المجمّعة', icon: <FileBarChart2 className="h-4 w-4" /> },
        { id: 'staff', label: 'فريق العمل والصلاحيات', icon: <UserPlus className="h-4 w-4" /> },
        { id: 'partner', label: 'طلب شراكة رسمية', icon: <Handshake className="h-4 w-4" /> },
      ]} />

      {tab === 'overview' && (
        <div className="space-y-4">
          <SectionHeader title="باقات بعدد الطلاب" subtitle="تُفعّل لكامل المؤسسة مع لوحة تقارير مجمّعة" />
          <div className="grid gap-3 sm:grid-cols-3">
            {PACKAGES.map((p) => (
              <div key={p.name} className="card-surface p-4">
                <Badge tone={p.tone}>{p.seats}</Badge>
                <div className="mt-3 font-display text-base font-bold">{p.name}</div>
                <div className="mt-1 text-sm font-extrabold text-[#0369A1] dark:text-[#7DD3FC]">{p.price}</div>
                <button onClick={() => toast(`تم إرسال طلب «${p.name}» لفريق المبيعات ✓`)} className={`mt-4 w-full ${TONE[p.tone].bg} ${TONE[p.tone].fg} rounded-xl py-2 text-xs font-bold`}>اختر الباقة</button>
              </div>
            ))}
          </div>
          <div className="card-surface p-5">
            <SectionHeader title="التقرير المجمّع الشهري" subtitle="يُصدّر لكل ولي أمر تقريره، ولإدارة السنتر ملخصاً عاماً" />
            <div className="grid gap-3 sm:grid-cols-3 text-center">
              {[['الحضور', '٩١٪', 'mint'], ['إتمام الكورسات', '٧٨٪', 'blue'], ['رضا الأسر', '٩٧٪', 'apricot']].map(([l, v]) => (
                <div key={l} className="rounded-2xl border p-4" style={{ borderColor: 'var(--border-soft)' }}><div className="font-display text-2xl font-extrabold">{v}</div><div className="text-xs muted">{l}</div></div>
              ))}
            </div>
            <button onClick={() => toast('تم تجهيز التقرير المجمّع PDF ✓')} className="btn-navy mt-4">تحميل التقرير المجمّع</button>
          </div>
        </div>
      )}

      {tab === 'staff' && (
        <div className="card-surface p-5">
          <SectionHeader title="حسابات فريق العمل" subtitle="صلاحيات مخصّصة لكل دور: مدرس، أخصائي، مساعد" />
          <div className="mb-4 flex flex-wrap gap-2">
            <input value={newStaff} onChange={(e) => setNewStaff(e.target.value)} placeholder="اسم عضو الفريق" className="input-field max-w-xs" />
            <select value={newRole} onChange={(e) => setNewRole(e.target.value)} className="input-field !w-auto text-xs"><option>مدرس</option><option>أخصائي</option><option>مساعد إداري</option></select>
            <button onClick={() => { if (!newStaff) return toast('اكتب الاسم أولاً', 'error'); setStaff((s) => [...s, { name: newStaff, role: newRole, status: 'نشط' }]); setNewStaff(''); toast('تمت إضافة الحساب وإرسال دعوة التفعيل ✓'); }} className="btn-primary"><Plus className="h-4 w-4" /> إضافة حساب</button>
          </div>
          <div className="space-y-2">
            {staff.map((s, i) => (
              <div key={i} className="row-hover flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-xs" style={{ borderColor: 'var(--border-soft)' }}>
                <div><div className="font-bold">{s.name}</div><div className="text-[11px] muted">{s.role}</div></div>
                <Badge tone="mint">{s.status}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'partner' && (
        <div className="card-surface max-w-2xl p-5">
          <SectionHeader title="طلب شراكة رسمية" subtitle="نتواصل معكم خلال يوم عمل لتوقيع الاتفاقية وتفعيل حسابات الطلاب" />
          <div className="grid gap-3 sm:grid-cols-2">
            <input className="input-field" placeholder="اسم المؤسسة" />
            <input className="input-field" placeholder="المحافظة" />
            <input className="input-field" placeholder="اسم المسؤول" />
            <input className="input-field" placeholder="رقم الهاتف" />
            <input className="input-field sm:col-span-2" placeholder="عدد الطلاب المتوقع" />
          </div>
          <button onClick={() => toast('تم استلام طلب الشراكة، سيتواصل معكم فريقنا قريباً ✓')} className="btn-primary mt-4">إرسال طلب الشراكة</button>
        </div>
      )}
    </div>
  );
};
