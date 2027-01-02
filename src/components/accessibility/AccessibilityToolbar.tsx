import React, { useEffect, useState } from 'react';
import {
  Accessibility, AlignJustify, Contrast, Eye, Link2, Minus, Moon,
  MousePointerClick, Plus, RotateCcw, Ruler, Sparkles, Volume2, VolumeX, X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface Props { open: boolean; onOpenChange: (v: boolean) => void }

const ToggleRow: React.FC<{ icon: React.ReactNode; label: string; checked: boolean; onChange: () => void }> = ({
  icon, label, checked, onChange,
}) => (
  <button type="button" onClick={onChange} role="switch" aria-checked={checked}
    className="row-hover flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-right">
    <span className="text-[#0284C7] dark:text-[#7DD3FC]">{icon}</span>
    <span className="flex-1 text-xs font-bold">{label}</span>
    <span className={`relative h-5 w-9 rounded-full transition ${checked ? 'bg-[#0EA5E9]' : 'bg-slate-300 dark:bg-slate-700'}`}>
      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${checked ? 'left-0.5' : 'left-[18px]'}`} />
    </span>
  </button>
);

export const AccessibilityToolbar: React.FC<Props> = ({ open, onOpenChange }) => {
  const { prefs, updatePrefs, resetPrefs, toast } = useApp();
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }, []);

  const scale = (delta: number) => {
    const next = Math.min(1.4, Math.max(0.85, Math.round((prefs.fontScale + delta) * 100) / 100));
    updatePrefs({ fontScale: next });
  };

  const readText = () => {
    if (!('speechSynthesis' in window)) {
      toast('متصفحك لا يدعم القراءة الصوتية، جرّب Chrome أو Safari.', 'error');
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const selection = window.getSelection()?.toString().trim();
    const main = document.querySelector('main')?.textContent?.trim() || '';
    const text = (selection || main).slice(0, 1800);
    if (!text) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ar-EG';
    u.rate = 0.92;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
    setSpeaking(true);
    toast(selection ? 'أقرأ لك النص المحدد الآن' : 'أقرأ لك محتوى الصفحة الآن', 'info');
  };

  return (
    <>
      {prefs.readingRuler && (
        <div className="reading-ruler" style={{ top: `${prefs.rulerY}%` }} aria-hidden="true" />
      )}
      <button type="button" onClick={() => onOpenChange(!open)} aria-label="لوحة سهولة الاستخدام"
        className="fixed bottom-20 left-4 z-[80] flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F172A] text-white shadow-float transition hover:scale-105 sm:bottom-6">
        {open ? <X className="h-6 w-6" /> : <Accessibility className="h-6 w-6" />}
      </button>

      {open && (
        <div className="fixed bottom-36 left-3 z-[85] w-[min(92vw,320px)] rounded-3xl border p-4 shadow-float animate-fadeUp sm:bottom-20 sm:left-6"
          style={{ background: 'var(--card-bg)', borderColor: 'var(--border-soft)' }} role="dialog" aria-label="إعدادات سهولة الاستخدام">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7] dark:bg-[#0C4A6E]/50"><Accessibility className="h-5 w-5" /></span>
            <div className="flex-1">
              <div className="font-display text-sm font-bold">لوحة سهولة الاستخدام</div>
              <div className="text-[10px] muted">تُحفظ تفضيلاتك تلقائياً على جهازك</div>
            </div>
            <button onClick={resetPrefs} className="rounded-lg p-1.5 row-hover" title="إعادة الضبط" aria-label="إعادة الضبط"><RotateCcw className="h-4 w-4" /></button>
          </div>

          {/* Font size */}
          <div className="mb-3 rounded-2xl border p-2.5" style={{ borderColor: 'var(--border-soft)' }}>
            <div className="mb-2 text-[11px] font-bold muted">حجم الخط</div>
            <div className="flex items-center gap-2">
              <button onClick={() => scale(-0.05)} className="btn-ghost flex-1 !px-2 !py-2"><Minus className="h-4 w-4" /> A−</button>
              <span className="min-w-[52px] text-center text-xs font-bold">{Math.round(prefs.fontScale * 100)}%</span>
              <button onClick={() => scale(0.05)} className="btn-ghost flex-1 !px-2 !py-2">A+ <Plus className="h-4 w-4" /></button>
            </div>
          </div>

          <div className="space-y-0.5">
            <ToggleRow icon={<Sparkles className="h-4 w-4" />} label="خط أوضح وأبعد بين الحروف" checked={prefs.clearFont} onChange={() => updatePrefs({ clearFont: !prefs.clearFont })} />
            <ToggleRow icon={<AlignJustify className="h-4 w-4" />} label="تباعد أسطر أوسع" checked={prefs.lineSpacing} onChange={() => updatePrefs({ lineSpacing: !prefs.lineSpacing })} />
            <ToggleRow icon={<Link2 className="h-4 w-4" />} label="إبراز الروابط" checked={prefs.highlightLinks} onChange={() => updatePrefs({ highlightLinks: !prefs.highlightLinks })} />
            <ToggleRow icon={<Moon className="h-4 w-4" />} label="الوضع الداكن" checked={prefs.darkMode} onChange={() => updatePrefs({ darkMode: !prefs.darkMode })} />
            <ToggleRow icon={<Contrast className="h-4 w-4" />} label="تباين عالي" checked={prefs.highContrast} onChange={() => updatePrefs({ highContrast: !prefs.highContrast })} />
            <ToggleRow icon={<Eye className="h-4 w-4" />} label="إيقاف الحركة والتأثيرات" checked={prefs.noMotion} onChange={() => updatePrefs({ noMotion: !prefs.noMotion })} />
            <ToggleRow icon={<MousePointerClick className="h-4 w-4" />} label="مؤشر كبير وواضح" checked={prefs.bigCursor} onChange={() => updatePrefs({ bigCursor: !prefs.bigCursor })} />
          </div>

          <div className="mt-3 space-y-2 border-t pt-3" style={{ borderColor: 'var(--border-soft)' }}>
            <button onClick={readText} className={`w-full ${speaking ? 'btn-navy' : 'btn-primary'} !py-2.5`}>
              {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {speaking ? 'إيقاف القراءة' : 'اقرأ لي النص'}
            </button>
            <ToggleRow icon={<Ruler className="h-4 w-4" />} label="مسطرة القراءة" checked={prefs.readingRuler} onChange={() => updatePrefs({ readingRuler: !prefs.readingRuler })} />
            {prefs.readingRuler && (
              <div className="px-3 pb-1">
                <label className="text-[11px] muted">موضع المسطرة</label>
                <input type="range" min={10} max={90} value={prefs.rulerY} onChange={(e) => updatePrefs({ rulerY: Number(e.target.value) })} className="w-full accent-[#0EA5E9]" />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
