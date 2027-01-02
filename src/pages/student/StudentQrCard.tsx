import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { CheckCircle2, QrCode, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge, IconTile } from '../../components/common/UI';

export const StudentQrCard: React.FC = () => {
  const { student, subscribed } = useApp();
  const [qr, setQr] = useState('');
  const payload = `MIDAD|STUDENT|${student.code}|${student.phone}|${student.name}`;

  useEffect(() => {
    QRCode.toDataURL(payload, { width: 360, margin: 1, color: { dark: '#0F172A', light: '#FFFFFF' }, errorCorrectionLevel: 'H' })
      .then(setQr).catch(() => {});
  }, [payload]);

  return (
    <div className="mx-auto max-w-md space-y-4 animate-fadeUp">
      <div className="card-surface overflow-hidden">
        <div className="bg-gradient-to-l from-[#0F172A] to-[#0369A1] p-5 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 font-black">م</span><span className="font-display font-extrabold">كارنيه طالب مِداد</span></div>
            <Badge tone={subscribed ? 'mint' : 'danger'}>{subscribed ? 'ساري' : 'غير ساري'}</Badge>
          </div>
          <div className="mt-4 text-sm font-bold">{student.name}</div>
          <div className="text-[11px] text-slate-200">{student.grade} · {student.center}</div>
        </div>
        <div className="flex flex-col items-center p-6 text-center">
          <div className="rounded-2xl border-4 border-[#E0F2FE] bg-white p-3 dark:border-[#0C4A6E]">
            {qr ? <img src={qr} alt={`كود QR للطالب ${student.name}`} className="h-48 w-48" /> : <QrCode className="h-48 w-48 text-slate-300" />}
          </div>
          <div className="mt-4 font-display text-lg font-extrabold tracking-wider" dir="ltr">{student.code}</div>
          <div className="text-xs muted" dir="ltr">{student.phone}</div>
          <div className="mt-4 flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1.5 text-[11px] font-bold text-emerald-700 dark:bg-[#064E3B]/30 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" /> كود فريد ومشفّر ضد التكرار
          </div>
          <p className="mt-3 text-[11px] leading-5 muted">اعرض هذا الكود عند الدخول للسنتر ليقوم المساعد بمسحه وتسجيل حضورك تلقائياً.</p>
        </div>
      </div>
      <div className="card-surface flex items-center gap-3 p-4">
        <IconTile icon={<CheckCircle2 className="h-5 w-5" />} tone="mint" />
        <div className="text-xs leading-6">حضورك مُسجّل في «التقرير الموحّد لولي الأمر» مع الدرجات والنجوم وسجل المدفوعات.</div>
      </div>
    </div>
  );
};
