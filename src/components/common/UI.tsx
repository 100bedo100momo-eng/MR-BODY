import React from 'react';
import { X } from 'lucide-react';
import type { PastelTone } from '../../types';
import { useApp } from '../../context/AppContext';

export const TONE: Record<PastelTone, { bg: string; darkBg: string; fg: string; soft: string; border: string }> = {
  blue: { bg: 'bg-[#E0F2FE]', darkBg: 'dark:bg-[#0C4A6E]/50', fg: 'text-[#0284C7] dark:text-[#7DD3FC]', soft: 'bg-[#F0F9FF] dark:bg-[#0C4A6E]/20', border: 'border-[#BAE6FD] dark:border-[#0C4A6E]' },
  apricot: { bg: 'bg-[#FFEDD5]', darkBg: 'dark:bg-[#7C2D12]/50', fg: 'text-[#EA580C] dark:text-[#FDBA74]', soft: 'bg-[#FFF7ED] dark:bg-[#7C2D12]/20', border: 'border-[#FED7AA] dark:border-[#7C2D12]' },
  pink: { bg: 'bg-[#FCE7F3]', darkBg: 'dark:bg-[#831843]/50', fg: 'text-[#DB2777] dark:text-[#F9A8D4]', soft: 'bg-[#FDF2F8] dark:bg-[#831843]/20', border: 'border-[#FBCFE8] dark:border-[#831843]' },
  mint: { bg: 'bg-[#D1FAE5]', darkBg: 'dark:bg-[#064E3B]/50', fg: 'text-[#059669] dark:text-[#6EE7B7]', soft: 'bg-[#ECFDF5] dark:bg-[#064E3B]/20', border: 'border-[#A7F3D0] dark:border-[#064E3B]' },
  violet: { bg: 'bg-[#EDE9FE]', darkBg: 'dark:bg-[#4C1D95]/50', fg: 'text-[#7C3AED] dark:text-[#C4B5FD]', soft: 'bg-[#F5F3FF] dark:bg-[#4C1D95]/20', border: 'border-[#DDD6FE] dark:border-[#4C1D95]' },
};

export const IconTile: React.FC<{ icon: React.ReactNode; tone?: PastelTone; size?: 'sm' | 'md' | 'lg'; className?: string }> = ({
  icon, tone = 'blue', size = 'md', className = '',
}) => {
  const t = TONE[tone];
  const dim = size === 'sm' ? 'w-9 h-9 rounded-lg' : size === 'lg' ? 'w-12 h-12 rounded-2xl' : 'w-10 h-10 rounded-xl';
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${dim} ${t.bg} ${t.darkBg} ${t.fg} ${className}`}>
      {icon}
    </span>
  );
};

export const Badge: React.FC<{ children: React.ReactNode; tone?: PastelTone | 'neutral' | 'danger'; className?: string }> = ({
  children, tone = 'neutral', className = '',
}) => {
  const styles = tone === 'neutral'
    ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
    : tone === 'danger'
      ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
      : `${TONE[tone].bg} ${TONE[tone].darkBg} ${TONE[tone].fg}`;
  return <span className={`chip ${styles} ${className}`}>{children}</span>;
};

export const ProgressBar: React.FC<{ value: number; tone?: PastelTone; label?: string }> = ({ value, tone = 'blue', label }) => {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const bar = tone === 'mint' ? 'bg-emerald-500' : tone === 'apricot' ? 'bg-orange-500' : tone === 'violet' ? 'bg-violet-500' : tone === 'pink' ? 'bg-pink-500' : 'bg-[#0EA5E9]';
  return (
    <div>
      {label && <div className="mb-1.5 flex items-center justify-between text-xs font-semibold muted"><span>{label}</span><span>{v}%</span></div>}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full rounded-full transition-all duration-500 ${bar}`} style={{ width: `${v}%` }} />
      </div>
    </div>
  );
};

export const SectionHeader: React.FC<{ title: string; subtitle?: string; action?: React.ReactNode }> = ({ title, subtitle, action }) => (
  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 className="font-display text-lg font-bold">{title}</h2>
      {subtitle && <p className="text-xs muted mt-0.5">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const Tabs: React.FC<{ items: { id: string; label: string; icon?: React.ReactNode }[]; active: string; onChange: (id: string) => void; className?: string }> = ({
  items, active, onChange, className = '',
}) => (
  <div className={`flex gap-1.5 overflow-x-auto rounded-2xl border p-1.5 ${className}`} style={{ background: 'var(--page-bg)', borderColor: 'var(--border-soft)' }} role="tablist">
    {items.map((it) => {
      const isActive = active === it.id;
      return (
        <button key={it.id} type="button" role="tab" aria-selected={isActive} onClick={() => onChange(it.id)}
          className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${isActive ? 'bg-[#0F172A] text-white shadow-sm dark:bg-[#0EA5E9]' : 'muted hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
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
        <div key={t.id} className={`pointer-events-auto max-w-md rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-float animate-fadeUp ${t.type === 'error' ? 'bg-rose-600' : t.type === 'info' ? 'bg-slate-800' : 'bg-emerald-600'}`}>
          {t.message}
        </div>
      ))}
    </div>
  );
};
