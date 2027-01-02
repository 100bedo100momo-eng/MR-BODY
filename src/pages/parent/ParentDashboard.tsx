import React, { useState } from 'react';
import {
  Activity, Award, Brain, CalendarCheck, CheckCircle2, CreditCard,
  FileCheck, HeartHandshake, MessageCircle, Star, Users, XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ATTENDANCE, whatsappLink } from '../../data/mockData';
import { Badge, IconTile, ProgressBar, SectionHeader, Tabs } from '../../components/common/UI';

export const ParentDashboard: React.FC = () => {
  const { students, student, setStudentId, stars, payments, assignments, setView, toast } = useApp();
  const [tab, setTab] = useState('report');

  const reportText = `تقرير مِداد الموحّد للطالب ${student.name} (${student.code})\n`
    + `• الحضور بالسنتر: ${ATTENDANCE.filter((a) => a.status === 'حاضر').length} من ${ATTENDANCE.length} أيام\n`
    + `• متوسط الدرجات الأونلاين: ٩٢٪ | الورقي: ٨٨٪\n`
    + `• النجوم والمكافآت: ${stars} نجمة\n`
    + `• الواجبات: ${assignments.filter((a) => a.status === 'مُصحّح').length} مُصحّح، ${assignments.filter((a) => a.status === 'قيد التصحيح').length} قيد التصحيح\n`
    + `• الاشتراك: ${student.subscriptionPlan} حتى ${student.subscriptionEnds}`;

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          <IconTile icon={<Users className="h-5 w-5" />} tone="mint" size="lg" />
          <div><h1 className="font-display text-lg font-bold">مرحباً بـ {student.parentName}</h1><div className="text-xs muted">تابع تقدم أبنائك في مكان واحد، لحظة بلحظة</div></div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={student.id} onChange={(e) => { setStudentId(e.target.value); toast('تم التبديل إلى ملف الابن/الابنة', 'info'); }}
            className="input-field !w-auto !py-2 text-xs font-bold" aria-label="اختر الابن">
            {students.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.grade}</option>)}
          </select>
          <a href={whatsappLink(reportText)} target="_blank" rel="noreferrer" className="btn-primary">
            <MessageCircle className="h-4 w-4" /> إرسال التقرير واتساب
          </a>
        </div>
      </div>

      {/* Unified summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'حضور السنتر', value: '٧ / ٨ أيام', tone: 'mint' as const, icon: <CalendarCheck className="h-5 w-5" /> },
          { label: 'درجات الأونلاين', value: '٩٢٪', tone: 'blue' as const, icon: <Award className="h-5 w-5" /> },
          { label: 'درجات الورقي', value: '٨٨٪', tone: 'violet' as const, icon: <FileCheck className="h-5 w-5" /> },
          { label: 'نجوم الأنشطة', value: `${stars} ⭐`, tone: 'apricot' as const, icon: <Star className="h-5 w-5" /> },
        ].map((s) => (
          <div key={s.label} className="card-surface p-4">
            <IconTile icon={s.icon} tone={s.tone} size="sm" />
            <div className="mt-2 font-display text-lg font-extrabold">{s.value}</div>
            <div className="text-xs muted">{s.label}</div>
          </div>
        ))}
      </div>

      <Tabs active={tab} onChange={setTab} items={[
        { id: 'report', label: 'التقرير الموحّد', icon: <Award className="h-4 w-4" /> },
        { id: 'attendance', label: 'سجل الحضور', icon: <CalendarCheck className="h-4 w-4" /> },
        { id: 'payments', label: 'المدفوعات', icon: <CreditCard className="h-4 w-4" /> },
        { id: 'care', label: 'التقييم والاستشارات', icon: <HeartHandshake className="h-4 w-4" /> },
      ]} />

      {tab === 'report' && (
        <div className="card-surface p-5">
          <SectionHeader title={`التقرير التربوي الموحّد · ${student.name}`} subtitle="يجمع حضور السنتر والدرجات والأنشطة والواجبات والمدفوعات في صفحة واحدة" />
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <div className="mb-2 text-xs font-bold">التحصيل الدراسي</div>
                {[['الرياضيات', 94, 'blue' as const], ['اللغة العربية', 88, 'apricot' as const], ['الإنجليزية', 91, 'mint' as const], ['الأنشطة المعرفية', 96, 'violet' as const]].map(([n, v, t]) => (
                  <div key={n as string} className="mb-2.5"><ProgressBar value={v as number} tone={t as 'blue'} label={n as string} /></div>
                ))}
              </div>
              <div className="rounded-xl bg-[#FFF7ED] p-3.5 dark:bg-[#7C2D12]/20">
                <div className="flex items-center gap-1.5 text-xs font-bold text-orange-700 dark:text-orange-300"><Activity className="h-4 w-4" /> الأنشطة والنجوم</div>
                <div className="mt-1 text-[11px] leading-5 muted">{stars} نجمة من ١٢ نشاطاً تفاعلياً · {student.activeDays} يوم نشاط متواصل هذا الشهر</div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="rounded-xl border p-3.5" style={{ borderColor: 'var(--border-soft)' }}>
                <div className="mb-2 text-xs font-bold">حالة الواجبات</div>
                {assignments.slice(0, 3).map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-2 py-1.5 text-[11px]">
                    <span className="truncate">{a.title}</span>
                    <Badge tone={a.status === 'مُصحّح' ? 'mint' : a.status === 'قيد التصحيح' ? 'apricot' : 'blue'}>{a.status}</Badge>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border p-3.5" style={{ borderColor: 'var(--border-soft)' }}>
                <div className="mb-2 text-xs font-bold">آخر المدفوعات</div>
                {payments.slice(0, 2).map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-1.5 text-[11px]">
                    <span>{p.plan} · {p.amount} ج.م</span>
                    <Badge tone={p.status === 'مقبول' ? 'mint' : p.status === 'مرفوض' ? 'danger' : 'apricot'}>{p.status}</Badge>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-[#F0F9FF] p-3.5 text-xs leading-6 text-[#0369A1] dark:bg-[#0C4A6E]/20 dark:text-[#7DD3FC]">
                <strong>توصية الأخصائي:</strong> استمرار ١٥ دقيقة يومياً على تمارين الضرب مع نشاط «رحلة الأعداد الفضائية» لتعزيز الثقة.
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'attendance' && (
        <div className="card-surface p-5">
          <SectionHeader title="سجل حضور السنتر" subtitle="يُسجّل عبر مسح كارنيه QR عند الوصول" />
          <div className="grid gap-2 sm:grid-cols-2">
            {ATTENDANCE.map((a) => (
              <div key={a.date} className="row-hover flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs" style={{ borderColor: 'var(--border-soft)' }}>
                <span className="font-semibold">{a.date}</span>
                <div className="flex items-center gap-2">
                  {a.notes && <span className="text-[10px] muted">{a.notes}</span>}
                  <Badge tone={a.status === 'حاضر' ? 'mint' : a.status === 'متأخر' ? 'apricot' : 'danger'}>
                    {a.status === 'حاضر' ? <CheckCircle2 className="h-3 w-3" /> : a.status === 'غائب' ? <XCircle className="h-3 w-3" /> : null}{a.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'payments' && (
        <div className="card-surface p-5">
          <SectionHeader title="سجل المدفوعات" subtitle="كل طلبات التحويل وحالات المراجعة" />
          <div className="space-y-2">
            {payments.map((p) => (
              <div key={p.id} className="row-hover flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs" style={{ borderColor: 'var(--border-soft)' }}>
                <div><div className="font-bold">{p.plan} · {p.amount} ج.م</div><div className="text-[10px] muted">{p.method} · {p.date} · {p.id}</div></div>
                <Badge tone={p.status === 'مقبول' ? 'mint' : p.status === 'مرفوض' ? 'danger' : 'apricot'}>{p.status}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'care' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <button onClick={() => setView('assessment')} className="card-surface row-hover flex items-start gap-3 p-5 text-right">
            <IconTile icon={<Brain className="h-5 w-5" />} tone="violet" size="lg" />
            <div><div className="font-display text-sm font-bold">استبيان مبدئي مجاني وخطة فردية</div><p className="mt-1 text-xs leading-6 muted">املأ الاستبيان ليصدر تقرير تقييم أولي، ثم يقيّم الأخصائي الأهداف من ١ إلى ٥.</p></div>
          </button>
          <button onClick={() => setView('consultations')} className="card-surface row-hover flex items-start gap-3 p-5 text-right">
            <IconTile icon={<HeartHandshake className="h-5 w-5" />} tone="pink" size="lg" />
            <div><div className="font-display text-sm font-bold">حجز استشارة أسرية أولية</div><p className="mt-1 text-xs leading-6 muted">اختر التخصص والمحافظة واحجز عبر المنصة أو واتساب مع ترشيحات مناسبة.</p></div>
          </button>
        </div>
      )}
    </div>
  );
};
