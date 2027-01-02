import React, { useState } from 'react';
import { Camera, CheckCircle2, Clock, FileCheck, FileUp, MessageSquare, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge, IconTile, Modal, SectionHeader } from '../../components/common/UI';

export const AssignmentsPage: React.FC = () => {
  const { assignments, updateAssignment, student, toast } = useApp();
  const [uploading, setUploading] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');

  const mine = assignments.filter((a) => a.student.includes(student.name.split(' ')[0]));

  const submit = (id: string) => {
    if (!fileName) { toast('اختر ملف PDF أو صورة الإجابة أولاً.', 'error'); return; }
    updateAssignment(id, { fileName, status: 'قيد التصحيح' });
    setUploading(null); setFileName('');
    toast('تم رفع الواجب بنجاح، سيُصحّح خلال ٢٤ ساعة ✓');
  };

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="card-surface flex items-center gap-3 p-5">
        <IconTile icon={<FileCheck className="h-5 w-5" />} tone="mint" size="lg" />
        <div><h1 className="font-display text-base font-bold">الواجبات المنزلية</h1><div className="text-xs muted">ارفع PDF أو صورة من كاميرا الموبايل، وتابع ملاحظات المدرس أو المساعد</div></div>
      </div>

      <SectionHeader title="واجباتي" subtitle={`${mine.length} واجبات`} />
      <div className="space-y-3">
        {mine.map((a) => (
          <div key={a.id} className="card-surface p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <IconTile icon={<FileCheck className="h-5 w-5" />} tone={a.status === 'مُصحّح' ? 'mint' : a.status === 'قيد التصحيح' ? 'apricot' : 'blue'} />
                <div>
                  <div className="text-sm font-bold">{a.title}</div>
                  <div className="text-[11px] muted">{a.course} · موعد التسليم {a.dueDate}</div>
                  {a.fileName && <div className="mt-1 text-[11px] text-[#0284C7] dark:text-[#7DD3FC]">📎 {a.fileName}</div>}
                </div>
              </div>
              <Badge tone={a.status === 'مُصحّح' ? 'mint' : a.status === 'قيد التصحيح' ? 'apricot' : 'blue'}>{a.status}</Badge>
            </div>

            {a.status === 'مُصحّح' && (
              <div className="mt-3 rounded-xl bg-[#ECFDF5] p-3 text-xs dark:bg-[#064E3B]/20">
                <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" /> الدرجة: {a.grade} / ٢٠
                </div>
                <div className="mt-1 flex items-start gap-1.5 muted"><MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {a.feedback}</div>
              </div>
            )}
            {a.status === 'قيد التصحيح' && <div className="mt-3 flex items-center gap-1.5 text-xs muted"><Clock className="h-3.5 w-3.5" /> بانتظار تصحيح المدرس أو المساعد</div>}
            {a.status === 'مطلوب' && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => { setUploading(a.id); setFileName(''); }} className="btn-primary !py-2 text-xs"><Upload className="h-4 w-4" /> رفع الإجابة</button>
              </div>
            )}
          </div>
        ))}
        {mine.length === 0 && <div className="card-surface p-6 text-center text-sm muted">لا توجد واجبات مسجّلة باسمك حالياً.</div>}
      </div>

      <Modal open={!!uploading} onClose={() => setUploading(null)} title="رفع إجابة الواجب">
        <div className="space-y-3">
          <p className="text-xs muted">يمكنك اختيار ملف PDF محفوظ أو التقاط صورة مباشرة من كاميرا الهاتف.</p>
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center" style={{ borderColor: 'var(--border-soft)' }}>
            <FileUp className="h-8 w-8 text-[#0EA5E9]" />
            <span className="text-xs font-bold">اضغط لاختيار PDF أو صورة</span>
            <input type="file" accept=".pdf,image/*" className="hidden" onChange={(e) => setFileName(e.target.files?.[0]?.name || 'إجابة_الواجب.jpg')} />
          </label>
          <label className="btn-ghost w-full cursor-pointer"><Camera className="h-4 w-4" /> التقاط صورة بالكاميرا
            <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => setFileName(e.target.files?.[0]?.name || 'صورة_كاميرا.jpg')} />
          </label>
          {fileName && <div className="rounded-xl bg-[#F0F9FF] p-3 text-xs font-bold text-[#0369A1] dark:bg-[#0C4A6E]/20 dark:text-[#7DD3FC]">📎 {fileName}</div>}
          <button onClick={() => uploading && submit(uploading)} className="btn-primary w-full">تسليم الواجب</button>
        </div>
      </Modal>
    </div>
  );
};
