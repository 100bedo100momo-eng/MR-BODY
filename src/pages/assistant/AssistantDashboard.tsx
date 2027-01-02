import React, { useState } from 'react';
import {
  Camera, CheckCircle2, ClipboardList, FileCheck, QrCode, Receipt,
  Search, XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge, IconTile, Modal, SectionHeader, Tabs } from '../../components/common/UI';

export const AssistantDashboard: React.FC = () => {
  const { payments, updatePaymentStatus, assignments, updateAssignment, toast } = useApp();
  const [tab, setTab] = useState('receipts');
  const [grading, setGrading] = useState<string | null>(null);
  const [grade, setGrade] = useState('18');
  const [feedback, setFeedback] = useState('عمل جيد، واصل التقدم!');
  const [scanOpen, setScanOpen] = useState(false);
  const [scanned, setScanned] = useState<string | null>(null);

  const review = (id: string, status: 'مقبول' | 'مرفوض') => {
    updatePaymentStatus(id, status);
    toast(status === 'مقبول' ? 'تم قبول الإيصال وتفعيل الاشتراك ✓' : 'تم رفض الإيصال وإشعار ولي الأمر', status === 'مقبول' ? 'success' : 'info');
  };

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <IconTile icon={<ClipboardList className="h-5 w-5" />} tone="pink" size="lg" />
          <div><h1 className="font-display text-lg font-bold">لوحة المساعد الإداري</h1><div className="text-xs muted">أ. إيمان سمير · صلاحيات مخصّصة</div></div>
        </div>
        <button onClick={() => setScanOpen(true)} className="btn-primary"><Camera className="h-4 w-4" /> مسح حضور بكاميرا الموبايل</button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[
          { label: 'إيصالات قيد المراجعة', value: payments.filter((p) => p.status === 'قيد المراجعة').length, tone: 'apricot' as const, icon: <Receipt className="h-5 w-5" /> },
          { label: 'واجبات قيد التصحيح', value: assignments.filter((a) => a.status === 'قيد التصحيح').length, tone: 'blue' as const, icon: <FileCheck className="h-5 w-5" /> },
          { label: 'حضور اليوم', value: '١٣٦ / ١٤٢', tone: 'mint' as const, icon: <CheckCircle2 className="h-5 w-5" /> },
        ].map((s) => <div key={s.label} className="card-surface p-4"><IconTile icon={s.icon} tone={s.tone} size="sm" /><div className="mt-2 font-display text-xl font-extrabold">{s.value}</div><div className="text-xs muted">{s.label}</div></div>)}
      </div>

      <Tabs active={tab} onChange={setTab} items={[
        { id: 'receipts', label: 'مراجعة إيصالات التحويل', icon: <Receipt className="h-4 w-4" /> },
        { id: 'grading', label: 'تصحيح الواجبات', icon: <FileCheck className="h-4 w-4" /> },
        { id: 'attendance', label: 'تسجيل الحضور', icon: <QrCode className="h-4 w-4" /> },
      ]} />

      {tab === 'receipts' && (
        <div className="space-y-3">
          {payments.map((p) => (
            <div key={p.id} className="card-surface p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <IconTile icon={<Receipt className="h-5 w-5" />} tone={p.status === 'مقبول' ? 'mint' : p.status === 'مرفوض' ? 'pink' : 'apricot'} />
                  <div>
                    <div className="text-sm font-bold">{p.student} · {p.amount} ج.م</div>
                    <div className="mt-0.5 text-[11px] muted">{p.method} من {p.senderNumber} · {p.plan} · {p.date}</div>
                    <div className="mt-1 text-[11px] text-[#0284C7] dark:text-[#7DD3FC]">📎 {p.receiptName} · {p.id}</div>
                  </div>
                </div>
                <Badge tone={p.status === 'مقبول' ? 'mint' : p.status === 'مرفوض' ? 'danger' : 'apricot'}>{p.status}</Badge>
              </div>
              {p.status === 'قيد المراجعة' && (
                <div className="mt-3 flex gap-2">
                  <button onClick={() => review(p.id, 'مقبول')} className="btn-primary !py-2 text-xs"><CheckCircle2 className="h-4 w-4" /> قبول وتفعيل</button>
                  <button onClick={() => review(p.id, 'مرفوض')} className="btn-ghost !py-2 text-xs !text-rose-600"><XCircle className="h-4 w-4" /> رفض</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'grading' && (
        <div className="space-y-3">
          {assignments.filter((a) => a.status === 'قيد التصحيح').map((a) => (
            <div key={a.id} className="card-surface flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3">
                <IconTile icon={<FileCheck className="h-5 w-5" />} tone="blue" />
                <div><div className="text-sm font-bold">{a.title}</div><div className="text-[11px] muted">{a.student} · {a.course} · 📎 {a.fileName}</div></div>
              </div>
              <button onClick={() => { setGrading(a.id); setGrade('18'); setFeedback('إجابة مرتّبة وواضحة، أحسنت!'); }} className="btn-primary !py-2 text-xs">تصحيح وإضافة ملاحظات</button>
            </div>
          ))}
        </div>
      )}

      {tab === 'attendance' && (
        <div className="card-surface p-5">
          <SectionHeader title="تسجيل حضور السنتر" subtitle="امسح كارنيه QR للطالب بالكاميرا أو ابحث برقمه" action={<button onClick={() => setScanOpen(true)} className="btn-primary"><Camera className="h-4 w-4" /> فتح الكاميرا</button>} />
          <div className="relative mb-4 max-w-sm">
            <Search className="absolute right-3 top-3.5 h-4 w-4 muted" />
            <input className="input-field !pr-10" placeholder="ابحث باسم الطالب أو الكود..." />
          </div>
          {scanned && <div className="mb-4 flex items-center gap-2 rounded-xl bg-[#ECFDF5] p-3 text-xs font-bold text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="h-4 w-4" /> تم تسجيل حضور {scanned} الآن</div>}
          <div className="grid gap-2 sm:grid-cols-2">
            {['يوسف أحمد محمود · MD-20481', 'مريم أحمد محمود · MD-20482', 'عمر خالد السيد · MD-20513', 'جنى محمد علي · MD-20590'].map((s) => (
              <button key={s} onClick={() => setScanned(s.split(' · ')[0])} className="row-hover flex items-center gap-2.5 rounded-xl border p-3 text-right text-xs font-semibold" style={{ borderColor: 'var(--border-soft)' }}>
                <QrCode className="h-5 w-5 text-[#0EA5E9]" /> {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <Modal open={grading !== null} onClose={() => setGrading(null)} title="تصحيح الواجب">
        <div className="space-y-3">
          <label className="text-xs font-bold">الدرجة من ٢٠</label>
          <input type="number" min={0} max={20} value={grade} onChange={(e) => setGrade(e.target.value)} className="input-field" />
          <label className="text-xs font-bold">ملاحظات للطالب وولي الأمر</label>
          <textarea rows={3} value={feedback} onChange={(e) => setFeedback(e.target.value)} className="input-field" />
          <button onClick={() => { if (grading) updateAssignment(grading, { status: 'مُصحّح', grade: Number(grade), feedback }); setGrading(null); toast('تم حفظ الدرجة والملاحظات ✓'); }}
            className="btn-primary w-full">حفظ التصحيح</button>
        </div>
      </Modal>

      <Modal open={scanOpen} onClose={() => setScanOpen(false)} title="مسح كارنيه QR بالكاميرا">
        <div className="space-y-4 text-center">
          <div className="relative mx-auto flex aspect-square w-56 items-center justify-center overflow-hidden rounded-2xl bg-[#0F172A] text-white">
            <div className="absolute inset-8 rounded-xl border-2 border-dashed border-[#0EA5E9]/70" />
            <QrCode className="h-20 w-20 text-white/40" />
            <div className="absolute right-6 left-6 h-0.5 bg-[#0EA5E9] animate-pulse" />
          </div>
          <p className="text-xs muted">وجّه الكاميرا نحو كود QR الموجود في كارنيه الطالب (واجهة جاهزة لربط getUserMedia + BarcodeDetector)</p>
          <button onClick={() => { setScanned('يوسف أحمد محمود'); setScanOpen(false); setTab('attendance'); toast('تم مسح الكود وتسجيل الحضور ✓'); }} className="btn-primary w-full">محاكاة مسح كارنيه يوسف</button>
        </div>
      </Modal>
    </div>
  );
};
