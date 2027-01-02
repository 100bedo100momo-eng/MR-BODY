import React, { useState } from 'react';
import {
  Award, BookOpen, Brain, CheckCircle2, FilePlus2, FileText, GraduationCap,
  Plus, Sparkles, Upload, Users, Wand2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { COURSES, IEP_GOALS, STUDENTS, TRAINING_COURSES } from '../../data/mockData';
import type { IepGoal } from '../../types';
import { Badge, IconTile, Modal, SectionHeader, Tabs, TONE } from '../../components/common/UI';

export const SpecialistDashboard: React.FC = () => {
  const { toast, setView } = useApp();
  const [tab, setTab] = useState('courses');
  const [goals, setGoals] = useState<IepGoal[]>(IEP_GOALS);
  const [reportOpen, setReportOpen] = useState(false);
  const [courseModal, setCourseModal] = useState(false);
  const [newCourse, setNewCourse] = useState('');
  const [generated, setGenerated] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);

  const avg = (goals.reduce((a, g) => a + g.score, 0) / goals.length).toFixed(1);
  const setScore = (id: string, score: number) => setGoals((g) => g.map((x) => (x.id === id ? { ...x, score } : x)));

  const generateQuestions = () => {
    setAiLoading(true);
    setTimeout(() => {
      setGenerated([
        '١. ما ناتج ٣٤٦ + ٢٨٧؟ (اختيار من متعدد مع تفسير خطوة بخطوة)',
        '٢. اكتب العدد ٥٠٣٢ في صورته التحليلية. (مقالي)',
        '٣. إذا كان ثمن القلم ٦ جنيهات، فكم ثمن ٧ أقلام؟ (مسألة حياتية)',
      ]);
      setAiLoading(false);
      toast('تم توليد ٣ أسئلة وإضافتها إلى بنك الأسئلة 🤖');
    }, 700);
  };

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <IconTile icon={<GraduationCap className="h-5 w-5" />} tone="violet" size="lg" />
          <div><h1 className="font-display text-lg font-bold">لوحة الأخصائي والمدرس</h1><div className="text-xs muted">د. هبة مصطفى · أخصائية تربوية · القليوبية</div></div>
        </div>
        <button onClick={() => setCourseModal(true)} className="btn-primary"><Plus className="h-4 w-4" /> إنشاء كورس جديد</button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'كورساتي', value: COURSES.length, tone: 'blue' as const, icon: <BookOpen className="h-5 w-5" /> },
          { label: 'طلابي المتابعون', value: 34, tone: 'mint' as const, icon: <Users className="h-5 w-5" /> },
          { label: 'خطط فردية نشطة', value: 12, tone: 'violet' as const, icon: <Brain className="h-5 w-5" /> },
          { label: 'أسئلة بنك الأسئلة', value: '+٤٨٠', tone: 'apricot' as const, icon: <FileText className="h-5 w-5" /> },
        ].map((s) => (
          <div key={s.label} className="card-surface p-4"><IconTile icon={s.icon} tone={s.tone} size="sm" /><div className="mt-2 font-display text-xl font-extrabold">{s.value}</div><div className="text-xs muted">{s.label}</div></div>
        ))}
      </div>

      <Tabs active={tab} onChange={setTab} items={[
        { id: 'courses', label: 'إدارة الكورسات', icon: <BookOpen className="h-4 w-4" /> },
        { id: 'iep', label: 'التقييم والخطط الفردية', icon: <Brain className="h-4 w-4" /> },
        { id: 'bank', label: 'بنك الأسئلة والذكاء الاصطناعي', icon: <Sparkles className="h-4 w-4" /> },
        { id: 'students', label: 'متابعة الطلاب', icon: <Users className="h-4 w-4" /> },
        { id: 'training', label: 'دوراتي التدريبية', icon: <Award className="h-4 w-4" /> },
      ]} />

      {tab === 'courses' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {COURSES.map((c) => (
            <div key={c.id} className="card-surface flex items-center gap-3 p-4">
              <IconTile icon={<span className="text-xl">{c.coverEmoji}</span>} tone={c.tone} />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold">{c.title}</div>
                <div className="text-[11px] muted">{c.units.length} وحدات · {c.stage} · {c.teacher}</div>
              </div>
              <Badge tone="mint">منشور</Badge>
            </div>
          ))}
        </div>
      )}

      {tab === 'iep' && (
        <div className="card-surface p-5">
          <SectionHeader title="بنك الأهداف الإجرائية · مقياس ١ إلى ٥" subtitle="يُقيّم الأخصائي كل هدف ويصدر تقريراً رقمياً واضحاً للأسرة"
            action={<button onClick={() => setReportOpen(true)} className="btn-primary"><FileText className="h-4 w-4" /> إصدار التقرير الرقمي</button>} />
          <div className="space-y-3">
            {goals.map((g) => (
              <div key={g.id} className="rounded-xl border p-3.5" style={{ borderColor: 'var(--border-soft)' }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div><Badge tone="violet">{g.domain}</Badge><div className="mt-1.5 text-xs font-bold">{g.goal}</div></div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} onClick={() => setScore(g.id, n)} aria-label={`تقييم ${n}`}
                        className={`h-8 w-8 rounded-lg text-xs font-extrabold transition ${g.score === n ? 'bg-[#0EA5E9] text-white' : 'row-hover border'}`}
                        style={{ borderColor: g.score === n ? undefined : 'var(--border-soft)' }}>{n}</button>
                    ))}
                  </div>
                </div>
                {g.notes && <div className="mt-1.5 text-[11px] muted">ملاحظة: {g.notes}</div>}
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl bg-[#F5F3FF] p-4 dark:bg-[#4C1D95]/20">
            <div className="text-xs font-bold">متوسط تحقيق الأهداف: <span className="text-lg text-violet-600 dark:text-violet-300">{avg} / ٥</span></div>
            <Badge tone="mint">تقدّم إيجابي</Badge>
          </div>
        </div>
      )}

      {tab === 'bank' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card-surface p-5">
            <SectionHeader title="أدوات الذكاء الاصطناعي" subtitle="توليد الأسئلة أو تفريغ ملف PDF إلى بنك الأسئلة بضغطة زر" />
            <div className="space-y-3">
              <button onClick={generateQuestions} disabled={aiLoading} className="btn-primary w-full">
                <Wand2 className="h-4 w-4" /> {aiLoading ? 'جارٍ التوليد...' : 'توليد أسئلة من درس الرياضيات'}
              </button>
              <label className="btn-ghost w-full cursor-pointer">
                <Upload className="h-4 w-4" /> تفريغ ملف PDF إلى بنك الأسئلة
                <input type="file" accept=".pdf" className="hidden" onChange={() => toast('تم تفريغ الصفحات واستخراج الأسئلة إلى بنك الأسئلة ✓')} />
              </label>
              {generated.length > 0 && (
                <div className="space-y-2 rounded-xl bg-[#F0F9FF] p-3 dark:bg-[#0C4A6E]/20">
                  {generated.map((q, i) => <div key={i} className="text-xs leading-6">✅ {q}</div>)}
                </div>
              )}
              <div className="text-[11px] muted">الواجهة جاهزة للربط بنموذج LLM + OCR لمعالجة المناهج المصرية.</div>
            </div>
          </div>
          <div className="card-surface p-5">
            <SectionHeader title="أحدث الأسئلة المضافة" subtitle="مصنّفة حسب الوحدة ومستوى الصعوبة" />
            <div className="space-y-2">
              {['الوحدة الأولى · الأعداد · سهل', 'الوحدة الأولى · الجمع · متوسط', 'الوحدة الثانية · الكسور · متقدم', 'القراءة والفهم · متوسط'].map((s, i) => (
                <div key={i} className="row-hover flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs" style={{ borderColor: 'var(--border-soft)' }}>
                  <span className="flex items-center gap-2"><FilePlus2 className="h-4 w-4 text-[#0EA5E9]" /> {s}</span>
                  <Badge tone="mint"><CheckCircle2 className="h-3 w-3" /> معتمد</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'students' && (
        <div className="card-surface p-5">
          <SectionHeader title="الطلاب المتابعون" subtitle="آخر تحديث لتقدم الأهداف والأنشطة" />
          <div className="grid gap-3 sm:grid-cols-2">
            {STUDENTS.map((s) => (
              <div key={s.id} className="row-hover flex items-center gap-3 rounded-xl border p-3" style={{ borderColor: 'var(--border-soft)' }}>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl font-bold text-white" style={{ background: s.avatarColor }}>{s.name.charAt(0)}</span>
                <div className="min-w-0 flex-1"><div className="text-xs font-bold">{s.name}</div><div className="text-[10px] muted">{s.grade} · {s.stars} نجمة</div></div>
                <button onClick={() => setView('assessment')} className="btn-ghost !px-2.5 !py-1.5 !text-[11px]">الخطة</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'training' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {TRAINING_COURSES.map((c) => (
            <div key={c.id} className="card-surface flex items-center gap-3 p-4">
              <IconTile icon={<span className="text-xl">{c.emoji}</span>} tone={c.tone} />
              <div className="min-w-0 flex-1"><div className="text-sm font-bold">{c.title}</div><div className="text-[11px] muted">{c.hours} ساعة · {c.enrolled} متدرب</div></div>
              <Badge tone="mint">شهادة PDF</Badge>
            </div>
          ))}
        </div>
      )}

      {/* Digital IEP report */}
      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="التقرير الرقمي للخطة الفردية (IEP)" wide>
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#F0F9FF] p-4 dark:bg-[#0C4A6E]/20">
            <div className="font-display text-sm font-bold">الطالب: يوسف أحمد محمود · MD-20481</div>
            <div className="text-xs muted">الأخصائية: د. هبة مصطفى · تاريخ التقرير: ٢٠٢٧/٠١/٠٢</div>
          </div>
          <div className="space-y-2">
            {goals.map((g) => (
              <div key={g.id} className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs" style={{ borderColor: 'var(--border-soft)' }}>
                <span className="flex-1">{g.goal}</span>
                <Badge tone={g.score >= 4 ? 'mint' : g.score >= 3 ? 'apricot' : 'danger'}>{g.score} / ٥</Badge>
              </div>
            ))}
          </div>
          <div className="rounded-xl bg-[#ECFDF5] p-3 text-xs leading-6 text-emerald-800 dark:text-emerald-200">
            <strong>التوصية التربوية:</strong> متوسط التحقيق {avg} من ٥. يُنصح بجلسات دعم أسبوعية في مهارات القراءة الجهرية مع متابعة أسبوعية لولي الأمر عبر التقرير الموحّد.
          </div>
          <button onClick={() => { setReportOpen(false); toast('تم إصدار التقرير الرقمي وإرساله لولي الأمر ✓'); }} className="btn-primary w-full">إرسال التقرير لولي الأمر</button>
        </div>
      </Modal>

      <Modal open={courseModal} onClose={() => setCourseModal(false)} title="إنشاء كورس جديد">
        <div className="space-y-3">
          <label className="text-xs font-bold">عنوان الكورس</label>
          <input value={newCourse} onChange={(e) => setNewCourse(e.target.value)} placeholder="مثال: الرياضيات للصف الرابع" className="input-field" />
          <label className="text-xs font-bold">المرحلة والمادة</label>
          <select className="input-field"><option>الابتدائي · رياضيات</option><option>الإعدادي · لغة عربية</option><option>الابتدائي · إنجليزي</option></select>
          <button onClick={() => { if (!newCourse) return toast('اكتب عنوان الكورس أولاً', 'error'); setCourseModal(false); setNewCourse(''); toast('تم إنشاء الكورس وأصبح جاهزاً لإضافة الوحدات ✓'); }}
            className="btn-primary w-full">حفظ ونشر الكورس</button>
        </div>
      </Modal>
    </div>
  );
};
