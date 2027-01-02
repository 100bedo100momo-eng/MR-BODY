import React from 'react';
import { FileText, Lock, Printer } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/UI';
import { WatermarkOverlay } from './WatermarkOverlay';

interface Props { open: boolean; onClose: () => void; fileName: string }

export const PdfViewer: React.FC<Props> = ({ open, onClose, fileName }) => {
  const { student, toast } = useApp();
  return (
    <Modal open={open} onClose={onClose} title={fileName} wide>
      <div className="no-context relative h-[58vh] overflow-hidden rounded-2xl border bg-white dark:bg-slate-900" style={{ borderColor: 'var(--border-soft)' }} onContextMenu={(e) => e.preventDefault()}>
        <div className="mx-auto mt-6 max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <div className="mb-5 flex items-center gap-3 border-b pb-3 dark:border-slate-700">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DBEAFE] text-[#1D4ED8]"><FileText className="h-5 w-5" /></span>
            <div><div className="font-display text-sm font-bold">Physics Pros · Class Sheet</div><div className="text-[11px] text-slate-500">{fileName}</div></div>
          </div>
          <div className="space-y-3 text-xs leading-7">
            <p className="font-bold">مسألة ١: جسم كتلته ٥ كجم سقط من ارتفاع ٢٠ م، احسب طاقته الكامنة عند السقوط وسرعته قبل لمس الأرض (ج = ١٠ م/ث²).</p>
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">الحل: ط ك = ك × ج × هـ = ٥ × ١٠ × ٢٠ = ١٠٠٠ جول …</div>
            <p className="font-bold">مسألة ٢: تيار ٢ أمبير يمر في مقاومة ٦ أوم لمدة ٣٠ ثانية، احسب الشغل الكهربائي المبذول.</p>
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">الحل: القدرة = ت² × م = ٢٤ واط ← الشغل = ٢٤ × ٣٠ = ٧٢٠ جول.</div>
          </div>
        </div>
        <WatermarkOverlay name={student.name} id={student.id} phone={student.phone} dense dark />
      </div>
      <div className="mt-3 flex items-center justify-between text-xs muted">
        <span className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" /> التنزيل والنقر الأيمن معطّلان · العلامة المائية باسمك و ID</span>
        <button onClick={() => toast('الطباعة معطّلة لحماية الملازم.', 'info')} className="btn-ghost !py-1.5 !text-xs"><Printer className="h-3.5 w-3.5" /> طباعة</button>
      </div>
    </Modal>
  );
};
