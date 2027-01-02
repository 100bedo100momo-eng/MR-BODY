import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { AttendanceStatus, HomeworkStatus } from "@/lib/types";

// بطاقة عامة
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-3xl border border-brand-900/5 bg-white p-5 shadow-card", className)}>
      {children}
    </div>
  );
}

// عنوان قسم
export function SectionTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn("mb-4 flex items-center gap-2 text-lg font-extrabold text-brand-900", className)}>{children}</h2>;
}

// بطاقة إحصائية
export function StatCard({
  icon,
  label,
  value,
  sub,
  tone = "green",
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  sub?: string;
  tone?: "green" | "gold" | "dark" | "red";
}) {
  const tones = {
    green: "bg-Chem/15 text-brand-800",
    gold: "bg-gold/15 text-gold",
    dark: "bg-brand-900/5 text-brand-900",
    red: "bg-red-50 text-red-500",
  };
  return (
    <Card className="flex items-center gap-4">
      <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl", tones[tone])}>{icon}</div>
      <div className="min-w-0">
        <div className="text-2xl font-black leading-6 text-brand-950">{value}</div>
        <div className="mt-1 text-sm text-charcoal/60">{label}</div>
        {sub && <div className="text-xs text-charcoal/40">{sub}</div>}
      </div>
    </Card>
  );
}

// شريط تقدم
export function ProgressBar({ value, className, barClassName }: { value: number; className?: string; barClassName?: string }) {
  return (
    <div className={cn("h-2.5 w-full overflow-hidden rounded-full bg-brand-900/10", className)}>
      <div
        className={cn("h-full rounded-full bg-gradient-to-l from-Chem-bright to-brand-700 transition-all", barClassName)}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

// شارة حالة الواجب
export function HomeworkBadge({ status }: { status: HomeworkStatus }) {
  const map: Record<HomeworkStatus, { text: string; cls: string }> = {
    pending: { text: "لم يُسلّم", cls: "bg-amber-50 text-amber-700 border-amber-200" },
    submitted: { text: "بانتظار المراجعة", cls: "bg-sky-50 text-sky-700 border-sky-200" },
    reviewed: { text: "تمت المراجعة", cls: "bg-Chem/15 text-brand-800 border-Chem/40" },
    late: { text: "متأخر", cls: "bg-red-50 text-red-600 border-red-200" },
  };
  const m = map[status];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold", m.cls)}>
      {status === "reviewed" && <span aria-hidden>✓</span>}
      {m.text}
    </span>
  );
}

// شارة الحضور
export function AttendanceBadge({ status }: { status: AttendanceStatus }) {
  const map: Record<AttendanceStatus, { text: string; cls: string }> = {
    present: { text: "حاضر", cls: "bg-Chem/15 text-brand-800 border-Chem/40" },
    absent: { text: "غائب", cls: "bg-red-50 text-red-600 border-red-200" },
    late: { text: "متأخر", cls: "bg-amber-50 text-amber-700 border-amber-200" },
    excused: { text: "غائب بعذر", cls: "bg-slate-100 text-slate-600 border-slate-200" },
  };
  const m = map[status];
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold", m.cls)}>{m.text}</span>
  );
}

// حالة فارغة
export function EmptyState({ icon, title, hint }: { icon?: ReactNode; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-brand-900/15 bg-mint/50 px-6 py-10 text-center">
      {icon && <div className="mb-3 text-brand-700/60">{icon}</div>}
      <div className="font-bold text-brand-900">{title}</div>
      {hint && <div className="mt-1 text-sm text-charcoal/50">{hint}</div>}
    </div>
  );
}

// زر أساسي
export function PrimaryButton({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-800 px-5 py-3 font-bold text-white shadow-soft transition hover:bg-brand-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
    >
      {children}
    </button>
  );
}

// زر ثانوي
export function GhostButton({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-2xl border border-brand-900/15 bg-white px-5 py-3 font-bold text-brand-900 transition hover:border-brand-700/40 hover:bg-mint active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
    >
      {children}
    </button>
  );
}

// حقل إدخال
export function Input({
  label,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <label className={cn("block", className)}>
      {label && <span className="mb-1.5 block text-sm font-bold text-brand-900">{label}</span>}
      <input
        {...props}
        className="w-full rounded-2xl border border-brand-900/15 bg-white px-4 py-3 text-brand-950 outline-none transition focus:border-Chem-bright focus:ring-2 focus:ring-Chem/30"
      />
    </label>
  );
}

// قائمة منسدلة
export function Select({
  label,
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <label className={cn("block", className)}>
      {label && <span className="mb-1.5 block text-sm font-bold text-brand-900">{label}</span>}
      <select
        {...props}
        className="w-full rounded-2xl border border-brand-900/15 bg-white px-4 py-3 text-brand-950 outline-none transition focus:border-Chem-bright focus:ring-2 focus:ring-Chem/30"
      >
        {children}
      </select>
    </label>
  );
}
