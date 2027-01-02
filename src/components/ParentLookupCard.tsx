import React, { useState } from 'react';
import {
  Bell, CheckCircle2, GraduationCap, Laptop, Search, Smartphone, User,
  UserSearch, XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Badge, IconTile } from './common/UI';

interface Props { compact?: boolean }
export const ParentLookupCard: React.FC<Props> = ({ compact = false }) => {
  const { lookupStudent, student, setStudentId, setView, toggleNotification, toast } = useApp();
  const [query, setQuery] = useState('');
  const [foundId, setFoundId] = useState<string | null>(null);
  const report = foundId ? lookupStudent(foundId) : undefined;

  const search = (id: string) => {
    const s = lookupStudent(id);
    if (!s) { toast('مفيش طالب مسجّل بهذا الـ ID.. جرّب PP-3042', 'error'); setFoundId(null); return; }
    setFoundId(s.id); setQuery(s.id);
  };

  const devices: { key: keyof typeof student.notifications; label: string; icon: React.ReactNode }[] = [
    { key: 'father', label: 'موبايل الأب', icon: <Smartphone className="h-4 w-4" /> },
    { key: 'mother', label: 'موبايل الأم', icon: <User className="h-4 w-4" /> },
    { key: 'desktop', label: 'الكمبيوتر', icon: <Laptop className="h-4 w-4" /> },
  ];

  return (
    <div className="card-surface p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <IconTile icon={<UserSearch className="h-5 w-5" />} tone="mint" size="lg" />
        <div>
          <div className="font-display text-base font-extrabold">ولي الأمر في الصورة</div>
          <div className="text-xs muted">اكتب الـ ID بتاع ابنك وهتظهر لك متابعته فوراً: الحضور ودرجات الكويزات والامتحانات</div>
        </div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); search(query); }} className="flex flex-wrap gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute right-3.5 top-3.5 h-4 w-4 muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="الـ ID بتاع الطالب · مثال PP-3042" className="input-field !pr-10 font-mono" dir="ltr" />
        </div>
        <button type="submit" className="btn-primary">اعرض المتابعة</button>
      </form>
      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] muted">
        <span>جرّب:</span>
        {['PP-3042', 'PP-2187', 'PP-3059'].map((id) => <button key={id} onClick={() => search(id)} className="chip bg-slate-100 font-mono hover:bg-[#DBEAFE] dark:bg-slate-800" dir="ltr">{id}</button>)}
      </div>

      {report && (
        <div className="mt-5 rounded-2xl border p-4 animate-fadeUp" style={{ borderColor: 'var(--border-soft)' }}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1220] font-display text-sm font-extrabold text-[#67E8F9]">{report.name.charAt(0)}</span>
              <div><div className="text-sm font-extrabold">{report.name} <span className="font-mono text-xs muted" dir="ltr">· {report.id}</span></div>
                <div className="text-[11px] muted">{report.stage === '3rd' ? 'الصف الثالث الثانوي' : 'تانية ثانوي بكالوريا'} · {report.track === 'center' ? 'سنتر + أونلاين' : 'أونلاين'} · ولي الأمر: {report.parentName}</div></div>
            </div>
            <Badge tone="mint"><CheckCircle2 className="h-3 w-3" /> حساب نشط</Badge>
          </div>

          <div className={`grid gap-3 ${compact ? 'sm:grid-cols-3' : 'sm:grid-cols-4'}`}>
            <div className="rounded-xl bg-[#EFF6FF] p-3 dark:bg-[#1E3A8A]/20"><div className="font-display text-lg font-extrabold text-[#1D4ED8] dark:text-[#93C5FD]">{report.quizScores.length}</div><div className="text-[11px] muted">كويزات منجزة</div></div>
            <div className="rounded-xl bg-[#ECFEFF] p-3 dark:bg-[#164E63]/20"><div className="font-display text-lg font-extrabold text-[#0891B2] dark:text-[#67E8F9]">{report.examScores[0]?.score ?? '—'}/{report.examScores[0]?.total ?? 30}</div><div className="text-[11px] muted">آخر امتحان شهر</div></div>
            <div className="rounded-xl bg-[#ECFDF5] p-3 dark:bg-[#064E3B]/20"><div className="font-display text-lg font-extrabold text-emerald-600 dark:text-emerald-300">{report.attendance.filter((a) => a.status === 'حاضر').length}/{report.attendance.length}</div><div className="text-[11px] muted">حضور السنتر</div></div>
            {!compact && <div className="rounded-xl bg-[#FFFBEB] p-3 dark:bg-[#78350F]/20"><div className="font-display text-lg font-extrabold text-amber-600 dark:text-amber-300">{report.compensationLeft} / 3</div><div className="text-[11px] muted">رصيد تعويض أونلاين</div></div>}
          </div>

          {!compact && (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <div className="mb-2 text-xs font-extrabold">آخر الدرجات</div>
                {[...report.quizScores, ...report.examScores].slice(0, 4).map((s, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 border-b py-1.5 text-[11px] last:border-0" style={{ borderColor: 'var(--border-soft)' }}>
                    <span className="truncate">{s.title}</span><span className="font-bold tabular-nums">{s.score}/{s.total}</span>
                  </div>
                ))}
              </div>
              <div>
                <div className="mb-2 text-xs font-extrabold">سجل الحضور</div>
                {report.attendance.slice(0, 4).map((a, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 border-b py-1.5 text-[11px] last:border-0" style={{ borderColor: 'var(--border-soft)' }}>
                    <span>{a.date}</span>
                    <Badge tone={a.status === 'حاضر' ? 'mint' : a.status === 'تعويض أونلاين' ? 'cyan' : 'rose'}>{a.status === 'حاضر' ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}{a.status}</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4" style={{ borderColor: 'var(--border-soft)' }}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1 text-[11px] font-bold"><Bell className="h-3.5 w-3.5 text-[#2563EB]" /> تفعيل الإشعارات على أكتر من جهاز:</span>
              {devices.map((d) => (
                <button key={d.key} onClick={() => toggleNotification(d.key, report.id)}
                  className={`chip border text-[11px] ${report.notifications[d.key] ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#1E3A8A]/30 dark:text-[#93C5FD]' : 'opacity-60'}`}>
                  {d.icon} {d.label} {report.notifications[d.key] ? '✓' : ''}
                </button>
              ))}
            </div>
            <button onClick={() => { setStudentId(report.id); setView('student'); }} className="btn-ghost !py-2 text-xs"><GraduationCap className="h-4 w-4" /> افتح بوابة الطالب</button>
          </div>
        </div>
      )}
    </div>
  );
};
