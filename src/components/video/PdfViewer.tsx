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
      <div className="no-context relative h-[60vh] overflow-hidden rounded-2xl border bg-white dark:bg-slate-900" style={{ borderColor: 'var(--border-soft)' }}
        onContextMenu={(e) => e.preventDefault()}>
        <div className="mx-auto mt-6 max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <div className="mb-5 flex items-center gap-3 border-b pb-3 dark:border-slate-700">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]"><FileText className="h-5 w-5" /></span>
            <div>
              <div className="font-display text-sm font-bold">مِداد · ورقة عمل محمية</div>
              <div className="text-[11px] text-slate-500">{fileName}</div>
            </div>
          </div>
          <div className="space-y-3 text-xs leading-7">
            <p className="font-bold">السؤال الأول: احسب ناتج كل مما يلي:</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">أ) ٢٣٤ + ١٤٨ = ...........</div>
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">ب) ٥٠٠ − ٢٧٦ = ...........</div>
            </div>
            <p className="font-bold">السؤال الثاني: اكتب العدد في صورته التحليلية:</p>
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">٧٤٢٥ = ........... + ........... + ........... + ...........</div>
            <p className="font-bold">السؤال الثالث: مسألة حياتية</p>
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">اشترى يوسف ٣ أقلام بـ ٧ جنيهات للقلم، كم دفع إجمالاً؟</div>
          </div>
        </div>
        <WatermarkOverlay name={student.name} phone={student.phone} code={student.code} dense dark />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs muted">
        <span className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" /> النقر الأيمن والتنزيل والطباعة معطّلة · العلامة المائية باسمك</span>
        <button onClick={() => toast('الطباعة والتنزيل معطّلة لحماية حقوق المحتوى.', 'info')} className="btn-ghost !py-1.5 !text-xs"><Printer className="h-3.5 w-3.5" /> طباعة</button>
      </div>
    </Modal>
  );
};
