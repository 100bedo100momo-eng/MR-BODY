"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  FileCheck2,
  UploadCloud,
  Star,
  BookOpen,
  Megaphone,
  Trophy,
  CalendarCheck,
  BellRing,
  KeyRound,
  Users,
  ClipboardCheck,
  Menu,
  X,
  Video,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

type IconKey =
  | "overview"
  | "homework"
  | "attendance"
  | "grades"
  | "materials"
  | "announcements"
  | "leaderboard"
  | "attendance-log"
  | "reminders"
  | "accounts"
  | "student"
  | "parent"
  | "links"
  | "hossasi";

const ICONS: Record<IconKey, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  homework: FileCheck2,
  attendance: UploadCloud,
  grades: Star,
  materials: BookOpen,
  announcements: Megaphone,
  leaderboard: Trophy,
  "attendance-log": CalendarCheck,
  reminders: BellRing,
  accounts: KeyRound,
  student: Users,
  parent: ClipboardCheck,
  links: Video,
  hossasi: RefreshCw,
};

export type SidebarSection = {
  id: string;
  label: string;
  icon: IconKey;
  badge?: number;
  content: ReactNode;
};

export type SidebarLink = {
  href: string;
  label: string;
  icon: IconKey;
};

export function DashboardSidebarMenu({
  sections,
  links = [],
  defaultId,
  title = "القائمة",
}: {
  sections: SidebarSection[];
  links?: SidebarLink[];
  defaultId?: string;
  title?: string;
}) {
  const [active, setActive] = useState(defaultId ?? sections[0]?.id);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const current = sections.find((s) => s.id === active) ?? sections[0];

  function itemButton(sec: SidebarSection, onSelect?: () => void) {
    const Icon = ICONS[sec.icon];
    const isActive = sec.id === active;
    return (
      <button
        key={sec.id}
        type="button"
        onClick={() => {
          setActive(sec.id);
          onSelect?.();
        }}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-right text-sm font-bold transition",
          isActive ? "bg-brand-900 text-white shadow-soft" : "text-brand-900 hover:bg-mint"
        )}
      >
        <span className="flex items-center gap-2.5">
          <Icon className={cn("h-4.5 w-4.5 shrink-0", isActive ? "text-Chem" : "text-brand-700")} />
          {sec.label}
        </span>
        {typeof sec.badge === "number" && sec.badge > 0 && (
          <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-black", isActive ? "bg-white/20 text-white" : "bg-red-100 text-red-600")}>
            {sec.badge}
          </span>
        )}
      </button>
    );
  }

  function linkItem(link: SidebarLink, onSelect?: () => void) {
    const Icon = ICONS[link.icon];
    return (
      <Link
        key={link.href}
        href={link.href}
        onClick={onSelect}
        className="flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-right text-sm font-bold text-brand-900 transition hover:bg-mint"
      >
        <Icon className="h-4.5 w-4.5 shrink-0 text-brand-700" />
        {link.label}
      </Link>
    );
  }

  return (
    <div className="mx-auto flex max-w-7xl items-start gap-6 px-4 py-6">
      {/* منيو جانبي على اليمين (RTL: أول عنصر في flex يظهر يميناً) */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-20 lg:block">
        <div className="rounded-3xl border border-brand-900/5 bg-white p-3 shadow-card">
          <div className="px-3.5 pb-2 pt-2 text-xs font-black text-charcoal/45">{title}</div>
          <nav className="space-y-1" aria-label="أقسام اللوحة">
            {sections.map((s) => itemButton(s))}
          </nav>
          {links.length > 0 && (
            <>
              <div className="my-3 border-t border-dashed border-brand-900/10" />
              <nav className="space-y-1" aria-label="روابط إضافية">
                {links.map((l) => linkItem(l))}
              </nav>
            </>
          )}
        </div>
      </aside>

      {/* المحتوى */}
      <div className="min-w-0 flex-1 space-y-5">
        {/* شريط منيو للموبايل */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl border border-brand-900/10 bg-white px-4 py-2.5 text-sm font-extrabold text-brand-900 shadow-card"
          >
            <Menu className="h-4 w-4" /> {title}
          </button>
          <div className="flex flex-1 gap-2 overflow-x-auto pb-1">
            {sections.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(s.id)}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition",
                  s.id === active ? "bg-brand-900 text-white" : "bg-white text-brand-900 shadow-card"
                )}
              >
                {s.label}
                {typeof s.badge === "number" && s.badge > 0 ? ` (${s.badge})` : ""}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-black text-brand-950 md:text-2xl">
            {sections.find((s) => s.id === active)?.label}
          </h2>
          {typeof current?.badge === "number" && current.badge > 0 && (
            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-black text-red-600">{current.badge} بانتظار الإجراء</span>
          )}
        </div>

        {current?.content}
      </div>

      {/* درج المنيو على اليمين للموبايل */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="إغلاق القائمة" onClick={() => setDrawerOpen(false)} className="absolute inset-0 bg-brand-950/40" />
          <div className="absolute inset-y-0 right-0 w-72 max-w-[85vw] overflow-y-auto bg-white p-4 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-base font-black text-brand-950">{title}</span>
              <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-xl bg-mint p-2 text-brand-900">
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="space-y-1">
              {sections.map((s) => itemButton(s, () => setDrawerOpen(false)))}
            </nav>
            {links.length > 0 && (
              <>
                <div className="my-3 border-t border-dashed border-brand-900/10" />
                <nav className="space-y-1">{links.map((l) => linkItem(l, () => setDrawerOpen(false)))}</nav>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
