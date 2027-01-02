import React, { useEffect, useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { Modal } from '../common/UI';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const usePwaInstall = () => {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  useEffect(() => {
    const handler = (e: Event) => { e.preventDefault(); setDeferred(e as BeforeInstallPromptEvent); };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);
  return deferred;
};

export const PwaInstallGuide: React.FC<{ deferred: BeforeInstallPromptEvent | null }> = ({ deferred }) => {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(() => localStorage.getItem('midad-pwa-dismissed') === '1');
  const [isStandalone] = useState(() => window.matchMedia('(display-mode: standalone)').matches);

  if (isStandalone || dismissed) return null;

  const install = async () => {
    if (deferred) {
      await deferred.prompt();
      await deferred.userChoice;
      setOpen(false);
    } else {
      setOpen(true);
    }
  };

  return (
    <>
      <div className="card-surface flex flex-wrap items-center gap-3 border-dashed p-3.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7] dark:bg-[#0C4A6E]/50"><Smartphone className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold">ثبّت «مِداد» على شاشة هاتفك</div>
          <div className="text-[11px] muted">تصفح بملء الشاشة بدون شريط المتصفح، ووصول أسرع للدروس</div>
        </div>
        <button onClick={install} className="btn-primary !px-3 !py-2 text-xs"><Download className="h-4 w-4" /> تثبيت التطبيق</button>
        <button onClick={() => { setDismissed(true); localStorage.setItem('midad-pwa-dismissed', '1'); }} className="rounded-lg p-1 row-hover" aria-label="إخفاء"><X className="h-4 w-4" /></button>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="خطوات تثبيت تطبيق مِداد">
        <div className="space-y-4 text-sm">
          <div className="rounded-2xl bg-[#F0F9FF] p-4 dark:bg-[#0C4A6E]/20">
            <div className="mb-2 font-bold text-[#0369A1] dark:text-[#7DD3FC]">على أندرويد (Chrome)</div>
            <ol className="list-inside list-decimal space-y-1 text-xs leading-6">
              <li>افتح المنصة في متصفح Chrome.</li>
              <li>اضغط على القائمة ⋮ أعلى يمين الشاشة.</li>
              <li>اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».</li>
              <li>اضغط «تثبيت» وسيظهر أيقونة مِداد بجانب تطبيقاتك.</li>
            </ol>
          </div>
          <div className="rounded-2xl bg-[#FFF7ED] p-4 dark:bg-[#7C2D12]/20">
            <div className="mb-2 flex items-center gap-1.5 font-bold text-[#C2410C] dark:text-[#FDBA74]"><Share className="h-4 w-4" /> على iPhone (Safari)</div>
            <ol className="list-inside list-decimal space-y-1 text-xs leading-6">
              <li>افتح المنصة في Safari.</li>
              <li>اضغط زر المشاركة ⬆️ في أسفل الشاشة.</li>
              <li>اختر «إضافة إلى الشاشة الرئيسية» ثم «إضافة».</li>
            </ol>
          </div>
          <p className="text-xs muted">بعد التثبيت سيعمل التطبيق بملء الشاشة دون شريط متصفح، ويحتفظ بإعدادات سهولة الاستخدام والوضع الليلي.</p>
        </div>
      </Modal>
    </>
  );
};
