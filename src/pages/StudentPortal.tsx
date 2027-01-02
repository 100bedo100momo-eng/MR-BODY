import React, { useMemo, useState } from 'react';
import {
  AlertTriangle, Bell, BookOpen, CalendarCheck, CheckCircle2, Clock,
  CreditCard, FileText, GraduationCap, KeyRound, Lock, PlayCircle,
  RefreshCw, ShieldCheck, Sparkles, Video, Wallet,
} from 'lucide-react';
import { useApp, TODAY } from '../context/AppContext';
import { COUPONS, LECTURES } from '../data/mockData';
import type { Lecture } from '../types';
import { Badge, Eyebrow, IconTile, ProgressBar, Tabs, TONE } from '../components/common/UI';
import { ProtectedVideoPlayer } from '../components/video/ProtectedVideoPlayer';
import { PdfViewer } from '../components/video/PdfViewer';
import { QuizGateModal } from '../components/QuizGateModal';
import { ReservationsPanel } from '../components/ReservationsPanel';

export const StudentPortal: React.FC = () => {
  const {
    student, students, setStudentId, quizResults, lectureExpired, lectureEndsAt,
    useCompensation, extendLecture, compensatedLectures, redeemCoupon, accessUntil, toast,
  } = useApp();
  const [tab, setTab] = useState('lectures');
  const [quizLecture, setQuizLecture] = useState<Lecture | null>(null);
  const [selectedId, setSelectedId] = useState('L-W2');
  const [partId, setPartId] = useState('p1');
  const [completedParts, setCompletedParts] = useState<string[]>([]);
  const [pdf, setPdf] = useState<string | null>(null);
  const [coupon, setCoupon] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; message: string } | null>(null);

  const stageLectures = useMemo(() => LECTURES.filter((l) => l.stage === student.stage), [student.stage]);
  const selected = stageLectures.find((l) => l.id === selectedId) || stageLectures[0];
  const key = `${student.id}:${selected.id}`;
  const quizPassed = !!quizResults[key]?.passed;
  const expired = lectureExpired(selected);
  const compensated = compensatedLectures.includes(key);
  const canWatch = quizPassed && (!expired || compensated);
  const part = selected.parts.find((p) => p.id === partId) || selected.parts[0];
  const ends = lectureEndsAt(selected);
  const daysLeft = Math.max(0, Math.ceil((ends.getTime() - new Date(`${TODAY}T23:59:00`).getTime()) / 86400000));

  const pickLecture = (l: Lecture) => { setSelectedId(l.id); setPartId(l.parts[0].id); };

  return (
    <div className="space-y-5 animate-fadeUp">
      {/* Identity + counters */}
      <div className="card-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#0B1220] px-3 py-2.5 font-display text-lg font-extrabold text-[#67E8F9]">{student.name.charAt(0)}</span>
            <div>
              <div className="flex flex-wrap items-center gap-2"><h1 className="font-display text-lg font-extrabold">{student.name}</h1><Badge tone="blue"><GraduationCap className="h-3 w-3" /> {student.stage === '3rd' ? 'تالتة ثانوي' : 'تانية ثانوي بكالوريا'}</Badge><Badge tone={student.track === 'center' ? 'cyan' : 'violet'}>{student.track === 'center' ? 'سنتر + أونلاين' : 'أونلاين فقط'}</Badge></div>
              <div className="mt-1 text-xs muted">ID: <span className="font-mono font-bold" dir="ltr">{student.id}</span> · {student.phone} · صلاحية الحساب حتى {accessUntil}</div>
            </div>
          </div>
          <select value={student.id} onChange={(e) => { setStudentId(e.target.value); setTab('lectures'); }} className="input-field !w-auto !py-2 text-xs font-bold" aria-label="تبديل الطالب">
            {students.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.id}</option>)}
          </select>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-4 dark:border-[#1E3A8A] dark:bg-[#1E3A8A]/20">
            <div className="flex items-center justify-between gap-2"><span className="flex items-center gap-1.5 text-xs font-extrabold text-[#1D4ED8] dark:text-[#93C5FD]"><RefreshCw className="h-4 w-4" /> رصيد تعويض الحصص أونلاين</span><Badge tone="blue">{student.compensationLeft} / 3</Badge></div>
            <div className="mt-2 flex gap-1.5">{[0, 1, 2].map((i) => <span key={i} className={`h-2 flex-1 rounded-full ${i < student.compensationLeft ? 'bg-[#2563EB]' : 'bg-slate-300 dark:bg-slate-700'}`} />)}</div>
            <p className="mt-2 text-[11px] leading-5 muted">٣ مرات بس سنوياً لطلاب السنتر.. وكل ما يخلص الرصيد الحساب بيتحول أونلاين تلقائياً.</p>
          </div>
          <div className="rounded-2xl border border-[#A5F3FC] bg-[#ECFEFF] p-4 dark:border-[#164E63] dark:bg-[#164E63]/20">
            <div className="flex items-center justify-between gap-2"><span className="flex items-center gap-1.5 text-xs font-extrabold text-[#0891B2] dark:text-[#67E8F9]"><Clock className="h-4 w-4" /> رصيد تمديد الحصة</span><Badge tone="cyan">{student.extensionLeft} / 2</Badge></div>
            <div className="mt-2 flex gap-1.5">{[0, 1].map((i) => <span key={i} className={`h-2 flex-1 rounded-full ${i < student.extensionLeft ? 'bg-[#06B6D4]' : 'bg-slate-300 dark:bg-slate-700'}`} />)}</div>
            <p className="mt-2 text-[11px] leading-5 muted">مرتان فقط سنوياً.. كل تمديد بيفتح المحاضرة ٢٤ ساعة إضافية بعد انتهاء الـ ٧ أيام.</p>
          </div>
        </div>
      </div>

      <Tabs active={tab} onChange={setTab} items={[
        { id: 'lectures', label: 'المحاضرات والكويز', icon: <PlayCircle className="h-4 w-4" /> },
        { id: 'reservations', label: 'الحجوزات الذاتية', icon: <CalendarCheck className="h-4 w-4" /> },
        { id: 'pay', label: 'الدفع والكوبونات', icon: <CreditCard className="h-4 w-4" /> },
        { id: 'report', label: 'تقريري وإشعارات الأهل', icon: <Bell className="h-4 w-4" /> },
      ]} />

      {tab === 'lectures' && (
        <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
          {/* Lecture list */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1"><Eyebrow>LECTURES</Eyebrow><Badge tone="neutral">{stageLectures.length} محاضرات</Badge></div>
            {stageLectures.map((l) => {
              const passed = !!quizResults[`${student.id}:${l.id}`]?.passed;
              const isExp = lectureExpired(l);
              const isComp = compensatedLectures.includes(`${student.id}:${l.id}`);
              const active = selected.id === l.id;
              return (
                <button key={l.id} onClick={() => pickLecture(l)}
                  className={`card-surface w-full p-4 text-right transition ${active ? '!border-[#2563EB] ring-2 ring-[#2563EB]/20' : ''}`}>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <Badge tone="blue">{l.week}</Badge>
                    {passed ? <Badge tone={isExp && !isComp ? 'rose' : 'mint'}>{isExp && !isComp ? 'صلاحية منتهية' : 'مفتوحة'}</Badge> : <Badge tone="amber"><Lock className="h-3 w-3" /> بانتظار الكويز</Badge>}
                  </div>
                  <div className="text-sm font-extrabold">{l.title}</div>
                  <div className="mt-1.5 text-[11px] muted">{l.date} · {l.durationLabel} · {l.parts.length} أجزاء</div>
                </button>
              );
            })}
            <div className="rounded-2xl bg-[#FFFBEB] p-3.5 text-[11px] leading-6 text-amber-800 dark:bg-[#78350F]/20 dark:text-amber-200">
              <strong>قاعدة النظام:</strong> فيديو المحاضرة للأونلاين ما بيفتحش إلا بعد حل الكويز التراكمي، وبيفضل متاح ٧ أيام من يوم التفعيل.
            </div>
          </div>

          {/* Lecture workspace */}
          <div className="min-w-0 space-y-4">
            <div className="card-surface p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div><Eyebrow>THIS LECTURE</Eyebrow><h2 className="mt-1 font-display text-xl font-extrabold">{selected.title}</h2><div className="text-xs muted">{selected.date} · {selected.durationLabel} · {selected.category}</div></div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={expired ? 'rose' : 'cyan'}><Clock className="h-3 w-3" /> {expired ? 'انتهت الصلاحية' : `متبقي ${daysLeft} أيام من ٧`}</Badge>
                  {(expired || compensated) && student.extensionLeft > 0 && <button onClick={() => extendLecture(selected.id)} className="btn-ghost !py-1.5 !text-xs"><Clock className="h-3.5 w-3.5" /> مدّد ٢٤ ساعة ({student.extensionLeft})</button>}
                </div>
              </div>

              {!quizPassed ? (
                <div className="rounded-2xl border-2 border-dashed border-[#FDE68A] bg-[#FFFBEB] p-6 text-center dark:border-[#78350F] dark:bg-[#78350F]/20">
                  <Lock className="mx-auto h-12 w-12 text-amber-500" />
                  <div className="mt-3 font-display text-lg font-extrabold">بوابة الكويز التراكمي</div>
                  <p className="mx-auto mt-1 max-w-md text-xs leading-6 muted">علشان تفتح فيديو المحاضرة لازم تحل الكويز التراكمي المسبق أولاً ({selected.quiz.durationMin} دقيقة · {selected.quiz.questions.length} أسئلة).</p>
                  <button onClick={() => setQuizLecture(selected)} className="btn-primary mt-4"><FileText className="h-4 w-4" /> ابدأ الكويز وافتح المحاضرة</button>
                </div>
              ) : expired && !compensated ? (
                <div className="rounded-2xl border-2 border-dashed border-[#FECDD3] bg-[#FFF1F2] p-6 text-center dark:border-[#881337] dark:bg-[#881337]/20">
                  <AlertTriangle className="mx-auto h-12 w-12 text-rose-500" />
                  <div className="mt-3 font-display text-lg font-extrabold">انتهت صلاحية المحاضرة (٧ أيام)</div>
                  <p className="mx-auto mt-1 max-w-md text-xs leading-6 muted">عندك {student.compensationLeft} تعويض أونلاين متبقي و{student.extensionLeft} تمديد ٢٤ ساعة. لو استنفدت التعويض الحساب بيتحول أونلاين تلقائياً.</p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <button onClick={() => useCompensation(selected.id)} className="btn-primary"><RefreshCw className="h-4 w-4" /> عوّضها أونلاين ({student.compensationLeft}/3)</button>
                    {student.extensionLeft > 0 && <button onClick={() => extendLecture(selected.id)} className="btn-ghost"><Clock className="h-4 w-4" /> تمديد ٢٤ ساعة ({student.extensionLeft}/2)</button>}
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-4 flex flex-wrap gap-2">
                    {selected.parts.map((p, i) => (
                      <button key={p.id} onClick={() => setPartId(p.id)} className={`chip border text-xs ${part.id === p.id ? '!border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#1E3A8A]/30 dark:text-[#93C5FD]' : ''}`} style={{ borderColor: part.id === p.id ? undefined : 'var(--border-soft)' }}>
                        {completedParts.includes(p.id) ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> : <PlayCircle className="h-3.5 w-3.5" />} الجزء {i + 1} · {p.durationMin}م
                      </button>
                    ))}
                  </div>
                  <ProtectedVideoPlayer part={part} lectureTitle={selected.title} completed={completedParts.includes(part.id)}
                    expired={false} onComplete={() => setCompletedParts((c) => [...new Set([...c, part.id])])} />
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    <div className="row-hover flex items-center gap-3 rounded-xl border p-3" style={{ borderColor: 'var(--border-soft)' }}>
                      <IconTile icon={<FileText className="h-5 w-5" />} tone="blue" size="sm" />
                      <div className="min-w-0 flex-1"><div className="text-xs font-bold">{selected.classSheet}</div><div className="text-[10px] muted">ملف تدريب محمي بعلامة مائية</div></div>
                      <button onClick={() => setPdf(selected.classSheet)} className="btn-ghost !px-2.5 !py-1.5 !text-[11px]">فتح</button>
                    </div>
                    <div className="row-hover flex items-center gap-3 rounded-xl border p-3" style={{ borderColor: 'var(--border-soft)' }}>
                      <IconTile icon={<Video className="h-5 w-5" />} tone="cyan" size="sm" />
                      <div className="min-w-0 flex-1"><div className="text-xs font-bold">{selected.homeworkVideoTitle}</div><div className="text-[10px] muted">فيديو حل الواجب على التطبيق</div></div>
                      <button onClick={() => toast('فيديو الواجب متاح بعد إنهاء أجزاء المحاضرة', 'info')} className="btn-ghost !px-2.5 !py-1.5 !text-[11px]">عرض</button>
                    </div>
                  </div>
                  <div className="mt-4"><ProgressBar value={(completedParts.length / selected.parts.length) * 100} tone="cyan" label="إنجاز أجزاء هذه المحاضرة" /></div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'reservations' && <ReservationsPanel />}

      {tab === 'pay' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card-surface p-5">
            <Eyebrow>PAYMENT GATEWAYS</Eyebrow>
            <h2 className="mt-1 font-display text-lg font-extrabold">اشترك أو جدّد بسهولة</h2>
            <p className="mt-1 text-xs muted">بوابات الدفع الإلكتروني + كوبونات التفعيل الفوري</p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {[
                { name: 'فوري · Fawry', icon: '🧾', tone: 'blue' as const },
                { name: 'Paymob', icon: '💳', tone: 'violet' as const },
                { name: 'محافظ إلكترونية', icon: '📲', tone: 'mint' as const },
                { name: 'فيزا / بطاقات', icon: '🏦', tone: 'navy' as const },
              ].map((m) => (
                <div key={m.name} className="row-hover flex items-center gap-2.5 rounded-xl border p-3" style={{ borderColor: 'var(--border-soft)' }}>
                  <IconTile icon={<span>{m.icon}</span>} tone={m.tone} size="sm" /><span className="text-xs font-bold">{m.name}</span>
                </div>
              ))}
            </div>
            <button onClick={() => toast('بوابات الدفع جاهزة للربط بـ Fawry / Paymob.. أو فعّل كوبوناً الآن', 'info')} className="btn-primary mt-4 w-full">إتمام الاشتراك</button>
          </div>
          <div className="card-surface p-5">
            <Eyebrow>INSTANT COUPON</Eyebrow>
            <h2 className="mt-1 font-display text-lg font-extrabold">عندك كوبون تفعيل؟</h2>
            <p className="mt-1 text-xs muted">اكتب الكود ويتفعّل حسابك فوراً بلا انتظار</p>
            <form onSubmit={(e) => { e.preventDefault(); setCouponMsg(redeemCoupon(coupon)); }} className="mt-4 flex gap-2">
              <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="PP-TRIAL7" className="input-field font-mono" dir="ltr" />
              <button type="submit" className="btn-navy shrink-0"><KeyRound className="h-4 w-4" /> تفعيل</button>
            </form>
            {couponMsg && <div className={`mt-3 rounded-xl p-3 text-xs font-bold ${couponMsg.ok ? 'bg-[#ECFDF5] text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{couponMsg.message}</div>}
            <div className="mt-4 rounded-xl bg-[#EFF6FF] p-3 text-[11px] leading-6 text-[#1D4ED8] dark:bg-[#1E3A8A]/20 dark:text-[#93C5FD]">
              كوبونات تجريبية: <span className="font-mono font-bold" dir="ltr">PP-TRIAL7</span> (٧ أيام) · <span className="font-mono font-bold" dir="ltr">PP-PHYSICS30</span> (٣٠ يوم)
              <div className="mt-1 muted">المتاحة حالياً: {COUPONS.filter((c) => c.active).length} أكواد</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'report' && (
        <div className="card-surface p-5">
          <Eyebrow>MY REPORT</Eyebrow>
          <h2 className="mt-1 font-display text-lg font-extrabold">تقريري وإشعارات ولي الأمر</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border p-4" style={{ borderColor: 'var(--border-soft)' }}>
              <div className="mb-2 text-xs font-extrabold">درجات الكويزات</div>
              {student.quizScores.map((q, i) => <div key={i} className="flex justify-between border-b py-1.5 text-[11px] last:border-0" style={{ borderColor: 'var(--border-soft)' }}><span>{q.title}</span><span className="font-bold">{q.score}/{q.total}</span></div>)}
            </div>
            <div className="rounded-2xl border p-4" style={{ borderColor: 'var(--border-soft)' }}>
              <div className="mb-2 text-xs font-extrabold">امتحانات الشهر</div>
              {student.examScores.map((e, i) => <div key={i} className="flex justify-between border-b py-1.5 text-[11px] last:border-0" style={{ borderColor: 'var(--border-soft)' }}><span>{e.title}</span><span className="font-bold">{e.score}/{e.total}</span></div>)}
            </div>
            <div className="rounded-2xl border p-4" style={{ borderColor: 'var(--border-soft)' }}>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold"><Bell className="h-4 w-4 text-[#2563EB]" /> أجهزة إشعارات الأهل</div>
              {(['father', 'mother', 'desktop'] as const).map((d) => (
                <div key={d} className="flex items-center justify-between py-1.5 text-[11px]"><span>{d === 'father' ? 'موبايل الأب' : d === 'mother' ? 'موبايل الأم' : 'الكمبيوتر'}</span><Badge tone={student.notifications[d] ? 'mint' : 'neutral'}>{student.notifications[d] ? 'مفعّل' : 'متوقف'}</Badge></div>
              ))}
              <p className="mt-2 text-[10px] leading-5 muted">المساعدين الأكاديميين بيتواصلوا أسبوعياً مع الطالب وولي الأمر لو فيه مشكلة علمية.</p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#EFF6FF] p-3 text-[11px] text-[#1D4ED8] dark:bg-[#1E3A8A]/20 dark:text-[#93C5FD]"><ShieldCheck className="h-4 w-4 shrink-0" /> جهازك المرتبط: {student.deviceLabel} · البث والملفات محميان بعلامة مائية باسمك و ID</div>
        </div>
      )}

      <QuizGateModal lecture={quizLecture} onClose={() => setQuizLecture(null)} />
      <PdfViewer open={!!pdf} onClose={() => setPdf(null)} fileName={pdf || ''} />
    </div>
  );
};
