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

export const PwaInstallGuide: React.FC<{ deferred: BeforeInstallPromptEvent | null; compact?: boolean }> = ({ deferred, compact }) => {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(() => localStorage.getItem('pp-pwa-dismissed') === '1');
  const [standalone] = useState(() => window.matchMedia('(display-mode: standalone)').matches);
  if (standalone || dismissed) return null;

  const install = async () => {
    if (deferred) { await deferred.prompt(); await deferred.userChoice; setOpen(false); }
    else setOpen(true);
  };

  return (
    <>
      <div className={`card-surface flex flex-wrap items-center gap-3 border-dashed p-3.5 ${compact ? '' : ''}`}>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DBEAFE] text-[#1D4ED8] dark:bg-[#1E3A8A]/50"><Smartphone className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold">التطبيق الفوري على المتصفح (PWA)</div>
          <div className="text-[11px] muted">ثبّت Physics Pros على الشاشة الرئيسية بملء الشاشة بدون متجر</div>
        </div>
        <button onClick={install} className="btn-primary !px-3 !py-2 text-xs"><Download className="h-4 w-4" /> تثبيت الآن</button>
        <button onClick={() => { setDismissed(true); localStorage.setItem('pp-pwa-dismissed', '1'); }} className="rounded-lg p-1 row-hover" aria-label="إخفاء"><X className="h-4 w-4" /></button>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="تثبيت تطبيق Physics Pros">
        <div className="space-y-4 text-sm">
          <div className="rounded-2xl bg-[#EFF6FF] p-4 dark:bg-[#1E3A8A]/20">
            <div className="mb-2 font-bold text-[#1D4ED8] dark:text-[#93C5FD]">أندرويد · Chrome</div>
            <ol className="list-inside list-decimal space-y-1 text-xs leading-6"><li>افتح المنصة في Chrome.</li><li>اضغط القائمة ⋮ ← «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».</li><li>اضغط «تثبيت».</li></ol>
          </div>
          <div className="rounded-2xl bg-[#ECFEFF] p-4 dark:bg-[#164E63]/20">
            <div className="mb-2 flex items-center gap-1.5 font-bold text-[#0891B2] dark:text-[#67E8F9]"><Share className="h-4 w-4" /> آيفون · Safari</div>
            <ol className="list-inside list-decimal space-y-1 text-xs leading-6"><li>افتح المنصة في Safari.</li><li>اضغط زر المشاركة ⬆️ ← «إضافة إلى الشاشة الرئيسية».</li></ol>
          </div>
          <p className="text-xs muted">نفس الحساب، نفس الكويزات والدرجات، واشعارات ولي الأمر على أكتر من جهاز.</p>
        </div>
      </Modal>
    </>
  );
};
