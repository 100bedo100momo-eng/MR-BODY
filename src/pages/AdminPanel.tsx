import React from 'react';
import {
  AlertTriangle, BookOpen, CalendarCheck, CheckCircle2, KeyRound,
  ShieldCheck, Smartphone, Unplug, Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LOGIN_ATTEMPTS } from '../data/mockData';
import { Badge, Eyebrow, IconTile, Tabs } from '../components/common/UI';
import { useState } from 'react';

export const AdminPanel: React.FC = () => {
  const { students, reservations, coupons, toast } = useApp();
  const [tab, setTab] = useState('students');

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="rounded-3xl bg-[#0B1220] p-6 text-white">
        <Eyebrow dark>OPERATIONS · لوحة الإدارة</Eyebrow>
        <h1 className="mt-2 font-display text-2xl font-extrabold">إدارة الطلاب، الحجوزات، والأمان</h1>
        <p className="mt-1 text-xs text-slate-300">نظرة سريعة على عدّادات التعويض والتمديد، حجوزات الخدمة الذاتية، وصلاحية الأجهزة.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'الطلاب المسجّلون', value: students.length, icon: <Users className="h-5 w-5" />, tone: 'blue' as const },
          { label: 'الحجوزات', value: reservations.length, icon: <CalendarCheck className="h-5 w-5" />, tone: 'cyan' as const },
          { label: 'أكواد نشطة', value: coupons.filter((c) => c.active).length, icon: <KeyRound className="h-5 w-5" />, tone: 'mint' as const },
          { label: 'محاولات مشبوهة', value: LOGIN_ATTEMPTS.filter((a) => a.status === 'مشبوه').length, icon: <AlertTriangle className="h-5 w-5" />, tone: 'rose' as const },
        ].map((s) => <div key={s.label} className="card-surface p-4"><IconTile icon={s.icon} tone={s.tone} size="sm" /><div className="mt-2 font-display text-xl font-extrabold">{s.value}</div><div className="text-xs muted">{s.label}</div></div>)}
      </div>

      <Tabs active={tab} onChange={setTab} items={[
        { id: 'students', label: 'الطلاب والعدّادات', icon: <Users className="h-4 w-4" /> },
        { id: 'bookings', label: 'الحجوزات', icon: <BookOpen className="h-4 w-4" /> },
        { id: 'security', label: 'الأجهزة والدخول', icon: <ShieldCheck className="h-4 w-4" /> },
      ]} />

      {tab === 'students' && (
        <div className="card-surface p-5">
          <div className="space-y-2.5">
            {students.map((s) => (
              <div key={s.id} className="row-hover flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-xs" style={{ borderColor: 'var(--border-soft)' }}>
                <div><div className="font-extrabold">{s.name} <span className="font-mono muted" dir="ltr">· {s.id}</span></div>
                  <div className="text-[11px] muted">{s.stage === '3rd' ? 'تالتة ثانوي' : 'بكالوريا'} · {s.track === 'center' ? 'سنتر + أونلاين' : 'أونلاين'} · {s.parentName}</div></div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="blue">تعويض {s.compensationLeft}/3</Badge>
                  <Badge tone="cyan">تمديد {s.extensionLeft}/2</Badge>
                  <Badge tone={s.notifications.father || s.notifications.mother ? 'mint' : 'neutral'}>إشعارات الأهل</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="card-surface p-5 space-y-2.5">
          {reservations.map((r) => (
            <div key={r.id} className="row-hover flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3.5 text-xs" style={{ borderColor: 'var(--border-soft)' }}>
              <div><div className="font-extrabold">{r.itemTitle}</div><div className="text-[11px] muted">{r.studentId} · {r.detail} · {r.date}</div></div>
              <Badge tone={r.status === 'مؤكّد' ? 'mint' : r.status === 'قيد الشحن' ? 'amber' : 'blue'}>{r.status}</Badge>
            </div>
          ))}
        </div>
      )}

      {tab === 'security' && (
        <div className="card-surface p-5 space-y-4">
          <div className="space-y-2">
            {students.map((s) => (
              <div key={s.id} className="row-hover flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-xs" style={{ borderColor: 'var(--border-soft)' }}>
                <div className="flex items-center gap-2"><Smartphone className="h-4 w-4 text-[#2563EB]" /><span className="font-bold">{s.name}</span><span className="muted">· {s.deviceLabel} ({s.deviceId})</span></div>
                <button onClick={() => toast(`تم إرسال أمر فك ربط جهاز ${s.name}`, 'info')} className="btn-ghost !px-2.5 !py-1.5 !text-[11px]"><Unplug className="h-3.5 w-3.5" /> فك ربط</button>
              </div>
            ))}
          </div>
          <div className="border-t pt-4" style={{ borderColor: 'var(--border-soft)' }}>
            <div className="mb-2 text-xs font-extrabold">سجل محاولات الدخول</div>
            {LOGIN_ATTEMPTS.map((a) => (
              <div key={a.id} className="row-hover flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-[11px] mb-2" style={{ borderColor: 'var(--border-soft)' }}>
                <div><div className="font-bold">{a.student}</div><div className="muted">{a.device} · {a.ip} · {a.time}</div></div>
                <Badge tone={a.status === 'مسموح' ? 'mint' : 'rose'}>{a.status === 'مسموح' ? <CheckCircle2 className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}{a.status}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
