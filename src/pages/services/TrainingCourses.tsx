import React, { useState } from 'react';
import { Award, CheckCircle2, Download, PlayCircle, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TRAINING_COURSES } from '../../data/mockData';
import type { TrainingCourse } from '../../types';
import { Badge, IconTile, Modal, SectionHeader, TONE } from '../../components/common/UI';

export const TrainingCourses: React.FC = () => {
  const { student, toast } = useApp();
  const [certCourse, setCertCourse] = useState<TrainingCourse | null>(null);
  const [trainee, setTrainee] = useState(student.parentName);
  const [enrolled, setEnrolled] = useState<string[]>(['t-1']);

  const enroll = (id: string) => {
    if (enrolled.includes(id)) return setCertCourse(TRAINING_COURSES.find((c) => c.id === id) || null);
    setEnrolled((e) => [...e, id]);
    toast('تم تسجيلك في الدورة، نراك في أول درس 🎉');
  };

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <IconTile icon={<Award className="h-5 w-5" />} tone="apricot" size="lg" />
          <div><h1 className="font-display text-lg font-bold">دورات وورش تدريبية بشهادات</h1><div className="text-xs muted">للمدرسين وأولياء الأمور والأخصائيين · شهادة إتمام PDF تلقائياً</div></div>
        </div>
        <Badge tone="mint"><CheckCircle2 className="h-3 w-3" /> شهادات معتمدة برقم تحقّق</Badge>
      </div>

      <SectionHeader title="الدورات المتاحة" subtitle="أكمل الدورة لتُصدر شهادتك فوراً" />
      <div className="grid gap-4 sm:grid-cols-2">
        {TRAINING_COURSES.map((c) => {
          const isEnrolled = enrolled.includes(c.id);
          return (
            <div key={c.id} className="card-surface p-4">
              <div className="flex items-start gap-3">
                <IconTile icon={<span className="text-xl">{c.emoji}</span>} tone={c.tone} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><Badge tone={c.tone}>{c.audience}</Badge>{c.certificate && <Badge tone="mint">شهادة PDF</Badge>}</div>
                  <div className="mt-2 text-sm font-bold">{c.title}</div>
                  <div className="mt-1 text-[11px] muted">{c.trainer} · {c.hours} ساعة · {c.lessons} دروس · {c.enrolled} متدرب</div>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={() => enroll(c.id)} className={isEnrolled ? 'btn-ghost flex-1 !py-2 text-xs' : 'btn-primary flex-1 !py-2 text-xs'}>
                  {isEnrolled ? <><PlayCircle className="h-4 w-4" /> متابعة / استعراض الشهادة</> : <><Users className="h-4 w-4" /> التسجيل مجاناً</>}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={!!certCourse} onClose={() => setCertCourse(null)} title="شهادة إتمام الدورة" wide>
        {certCourse && (
          <div className="space-y-4">
            <label className="block text-xs font-bold">اسم المتدرب الظاهر على الشهادة</label>
            <input value={trainee} onChange={(e) => setTrainee(e.target.value)} className="input-field" />
            <div id="certificate-print" className="relative overflow-hidden rounded-2xl border-4 border-double border-[#0F172A] bg-white p-8 text-center text-[#0F172A]">
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.05]"><span className="text-8xl font-black">مِداد</span></div>
              <div className="relative">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F172A] text-xl font-black text-white">م</div>
                <div className="mt-3 font-display text-lg font-extrabold">شهادة إتمام</div>
                <div className="mt-1 text-xs muted">تُمنح هذه الشهادة لـ</div>
                <div className="mt-2 font-display text-2xl font-extrabold text-[#0369A1]">{trainee}</div>
                <div className="mt-2 text-xs leading-6">لإتمام بنجاح دورة <strong>«{certCourse.title}»</strong> بواقع {certCourse.hours} ساعة تدريبية، تحت إشراف {certCourse.trainer}.</div>
                <div className="mt-6 flex items-end justify-between border-t pt-4 text-right text-[11px]">
                  <div><div className="font-bold">منصة مِداد التعليمية</div><div className="muted">التاريخ: ٢٠٢٧/٠١/٠٢</div></div>
                  <div className={`rounded-full px-3 py-1 text-[10px] font-bold ${TONE[certCourse.tone].bg} ${TONE[certCourse.tone].fg}`}>رقم التحقّق: MD-CERT-{certCourse.id.toUpperCase()}-2027</div>
                </div>
              </div>
            </div>
            <button onClick={() => { toast('جارٍ تجهيز ملف PDF، اختر «حفظ بصيغة PDF» من نافذة الطباعة', 'info'); setTimeout(() => window.print(), 250); }}
              className="btn-primary w-full"><Download className="h-4 w-4" /> تحميل الشهادة PDF</button>
          </div>
        )}
      </Modal>
    </div>
  );
};
