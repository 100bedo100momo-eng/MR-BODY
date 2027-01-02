import React from 'react';
import { X } from 'lucide-react';
import type { Tone } from '../../types';
import { useApp } from '../../context/AppContext';

export const TONE: Record<Tone, { bg: string; darkBg: string; fg: string; soft: string; border: string; bar: string }> = {
  blue: { bg: 'bg-[#DBEAFE]', darkBg: 'dark:bg-[#1E3A8A]/50', fg: 'text-[#1D4ED8] dark:text-[#93C5FD]', soft: 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/20', border: 'border-[#BFDBFE] dark:border-[#1E3A8A]', bar: 'bg-[#2563EB]' },
  cyan: { bg: 'bg-[#CFFAFE]', darkBg: 'dark:bg-[#164E63]/50', fg: 'text-[#0891B2] dark:text-[#67E8F9]', soft: 'bg-[#ECFEFF] dark:bg-[#164E63]/20', border: 'border-[#A5F3FC] dark:border-[#164E63]', bar: 'bg-[#06B6D4]' },
  navy: { bg: 'bg-[#E2E8F0]', darkBg: 'dark:bg-[#1E293B]', fg: 'text-[#0F172A] dark:text-[#E2E8F0]', soft: 'bg-[#F1F5F9] dark:bg-[#1E293B]/50', border: 'border-[#CBD5E1] dark:border-[#334155]', bar: 'bg-[#0B1220] dark:bg-[#94A3B8]' },
  violet: { bg: 'bg-[#EDE9FE]', darkBg: 'dark:bg-[#4C1D95]/50', fg: 'text-[#7C3AED] dark:text-[#C4B5FD]', soft: 'bg-[#F5F3FF] dark:bg-[#4C1D95]/20', border: 'border-[#DDD6FE] dark:border-[#4C1D95]', bar: 'bg-[#7C3AED]' },
  amber: { bg: 'bg-[#FEF3C7]', darkBg: 'dark:bg-[#78350F]/50', fg: 'text-[#D97706] dark:text-[#FCD34D]', soft: 'bg-[#FFFBEB] dark:bg-[#78350F]/20', border: 'border-[#FDE68A] dark:border-[#78350F]', bar: 'bg-[#F59E0B]' },
  mint: { bg: 'bg-[#D1FAE5]', darkBg: 'dark:bg-[#064E3B]/50', fg: 'text-[#059669] dark:text-[#6EE7B7]', soft: 'bg-[#ECFDF5] dark:bg-[#064E3B]/20', border: 'border-[#A7F3D0] dark:border-[#064E3B]', bar: 'bg-[#10B981]' },
  rose: { bg: 'bg-[#FFE4E6]', darkBg: 'dark:bg-[#881337]/50', fg: 'text-[#E11D48] dark:text-[#FDA4AF]', soft: 'bg-[#FFF1F2] dark:bg-[#881337]/20', border: 'border-[#FECDD3] dark:border-[#881337]', bar: 'bg-[#E11D48]' },
};

export const IconTile: React.FC<{ icon: React.ReactNode; tone?: Tone; size?: 'sm' | 'md' | 'lg'; className?: string }> = ({
  icon, tone = 'blue', size = 'md', className = '',
}) => {
  const t = TONE[tone];
  const dim = size === 'sm' ? 'w-9 h-9 rounded-lg' : size === 'lg' ? 'w-12 h-12 rounded-2xl' : 'w-10 h-10 rounded-xl';
  return <span className={`inline-flex shrink-0 items-center justify-center ${dim} ${t.bg} ${t.darkBg} ${t.fg} ${className}`}>{icon}</span>;
};

export const Badge: React.FC<{ children: React.ReactNode; tone?: Tone | 'neutral'; className?: string }> = ({ children, tone = 'neutral', className = '' }) => {
  const styles = tone === 'neutral'
    ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
    : `${TONE[tone].bg} ${TONE[tone].darkBg} ${TONE[tone].fg}`;
  return <span className={`chip ${styles} ${className}`}>{children}</span>;
};

export const ProgressBar: React.FC<{ value: number; tone?: Tone; label?: string }> = ({ value, tone = 'blue', label }) => {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div>
      {label && <div className="mb-1.5 flex items-center justify-between text-xs font-semibold muted"><span>{label}</span><span>{v}%</span></div>}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full rounded-full transition-all duration-500 ${TONE[tone].bar}`} style={{ width: `${v}%` }} />
      </div>
    </div>
  );
};

export const Eyebrow: React.FC<{ children: React.ReactNode; dark?: boolean; className?: string }> = ({ children, dark = false, className = '' }) => (
  <span className={`eyebrow ${dark ? 'text-[#67E8F9]' : 'text-[#2563EB] dark:text-[#67E8F9]'} ${className}`}>
    <span className="h-1.5 w-1.5 rounded-full bg-current" /> {children}
  </span>
);

export const SectionHeading: React.FC<{ eyebrow: string; title: string; subtitle?: string; dark?: boolean; action?: React.ReactNode }> = ({
  eyebrow, title, subtitle, dark = false, action,
}) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <Eyebrow dark={dark}>{eyebrow}</Eyebrow>
      <h2 className={`mt-2 font-display text-2xl font-extrabold sm:text-3xl ${dark ? 'text-white' : ''}`}>{title}</h2>
      {subtitle && <p className={`mt-1.5 text-sm leading-7 ${dark ? 'text-slate-300' : 'muted'}`}>{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const Tabs: React.FC<{ items: { id: string; label: string; icon?: React.ReactNode }[]; active: string; onChange: (id: string) => void; className?: string }> = ({
  items, active, onChange, className = '',
}) => (
  <div className={`flex gap-1.5 overflow-x-auto rounded-2xl border p-1.5 ${className}`} style={{ background: 'var(--page-bg)', borderColor: 'var(--border-soft)' }} role="tablist">
    {items.map((it) => {
      const on = active === it.id;
      return (
        <button key={it.id} type="button" role="tab" aria-selected={on} onClick={() => onChange(it.id)}
          className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${on ? 'bg-[#0B1220] text-white shadow-sm dark:bg-[#2563EB]' : 'muted hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
          {it.icon}{it.label}
        </button>
      );
    })}
  </div>
);

export const Modal: React.FC<{ open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }> = ({
  open, onClose, title, children, wide,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className={`max-h-[90vh] w-full overflow-y-auto rounded-3xl border p-5 shadow-float animate-fadeUp ${wide ? 'max-w-3xl' : 'max-w-lg'}`}
        style={{ background: 'var(--card-bg)', borderColor: 'var(--border-soft)' }} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 row-hover" aria-label="إغلاق"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const ToastStack: React.FC = () => {
  const { toasts } = useApp();
  return (
    <div className="pointer-events-none fixed bottom-24 left-4 right-4 z-[120] flex flex-col items-center gap-2 sm:left-auto sm:right-6 sm:items-end">
      {toasts.map((t) => (
        <div key={t.id} className={`pointer-events-auto max-w-md rounded-xl px-4 py-3 text-sm font-bold text-white shadow-float animate-fadeUp ${t.type === 'error' ? 'bg-rose-600' : t.type === 'info' ? 'bg-[#0B1220]' : 'bg-emerald-600'}`}>
          {t.message}
        </div>
      ))}
    </div>
  );
};
