import React, { useState } from 'react';
import {
  Accessibility, BookOpen, Download, GraduationCap, HelpCircle, Home,
  LayoutDashboard, Menu, Moon, ShieldCheck, Sun, UserSearch, Users, X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BRAND } from '../../data/mockData';
import type { ViewId } from '../../types';
import { IconTile } from '../common/UI';

const LANDING_LINKS = [
  { href: '#stages', label: 'المراحل' },
  { href: '#week', label: 'خط الأسبوع' },
  { href: '#app', label: 'جوه التطبيق' },
  { href: '#download', label: 'حمّل التطبيق' },
  { href: '#parent', label: 'متابعة ولي الأمر' },
  { href: '#faq', label: 'FAQ' },
];

const PORTALS: { id: ViewId; label: string; icon: React.ReactNode; tone: 'blue' | 'mint' | 'navy' }[] = [
  { id: 'student', label: 'بوابة الطالب', icon: <GraduationCap className="h-5 w-5" />, tone: 'blue' },
  { id: 'parent', label: 'متابعة ولي الأمر', icon: <UserSearch className="h-5 w-5" />, tone: 'mint' },
  { id: 'admin', label: 'لوحة الإدارة', icon: <ShieldCheck className="h-5 w-5" />, tone: 'navy' },
];

export const AppShell: React.FC<{ children: React.ReactNode; onOpenA11y: () => void; onOpenHelp: () => void }> = ({
  children, onOpenA11y, onOpenHelp,
}) => {
  const { view, setView, prefs, updatePrefs, student } = useApp();
  const [drawer, setDrawer] = useState(false);
  const inside = view !== 'home';

  const jump = (href: string) => {
    setView('home');
    setDrawer(false);
    setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' }), 80);
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--page-bg)' }}>
      <header className="sticky top-0 z-40 border-b backdrop-blur-md" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-soft)' }}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setDrawer(true)} className="rounded-xl p-2 row-hover lg:hidden" aria-label="القائمة"><Menu className="h-5 w-5" /></button>
            <button onClick={() => setView('home')} className="flex items-center gap-2.5 text-right">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1220] font-display text-sm font-black text-[#67E8F9] shadow-sm">PP</span>
              <span className="block leading-tight">
                <span className="block font-display text-base font-extrabold tracking-tight">{BRAND.name}</span>
                <span className="block text-[10px] muted">{BRAND.teacherAr}</span>
              </span>
            </button>
            <nav className="mr-4 hidden items-center gap-0.5 lg:flex">
              {LANDING_LINKS.map((l) => <button key={l.href} onClick={() => jump(l.href)} className="rounded-lg px-2.5 py-2 text-xs font-bold row-hover">{l.label}</button>)}
            </nav>
          </div>

          <div className="flex items-center gap-1.5">
            {inside && (
              <div className="hidden items-center gap-1 rounded-xl border p-1 md:flex" style={{ borderColor: 'var(--border-soft)' }}>
                {PORTALS.map((p) => (
                  <button key={p.id} onClick={() => setView(p.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${view === p.id ? 'bg-[#0B1220] text-white dark:bg-[#2563EB]' : 'row-hover'}`}>{p.label}</button>
                ))}
              </div>
            )}
            <button onClick={() => updatePrefs({ darkMode: !prefs.darkMode })} className="rounded-xl p-2 row-hover" aria-label="الوضع الليلي">
              {prefs.darkMode ? <Sun className="h-5 w-5 text-amber-500" /> : <Moon className="h-5 w-5" />}
            </button>
            <button onClick={onOpenA11y} className="rounded-xl p-2 row-hover" aria-label="سهولة الاستخدام"><Accessibility className="h-5 w-5 text-[#2563EB]" /></button>
            <button onClick={onOpenHelp} className="rounded-xl p-2 row-hover" aria-label="المساعد الذكي"><HelpCircle className="h-5 w-5 text-[#0891B2]" /></button>
            <button onClick={() => setView(view === 'student' ? 'home' : 'student')} className="btn-primary hidden !px-3 !py-2 text-xs sm:inline-flex">
              {view === 'student' ? <Home className="h-4 w-4" /> : <LayoutDashboard className="h-4 w-4" />}
              {view === 'student' ? 'الرئيسية' : 'بوابة الطالب'}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6">{children}</div>

      {inside && (
        <nav className="fixed bottom-0 right-0 left-0 z-40 border-t px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
          style={{ background: 'var(--card-bg)', borderColor: 'var(--border-soft)' }}>
          <div className="mx-auto flex max-w-md items-center justify-around">
            {[
              { id: 'home' as ViewId, label: 'الرئيسية', icon: <Home className="h-5 w-5" /> },
              { id: 'student' as ViewId, label: 'الطالب', icon: <GraduationCap className="h-5 w-5" /> },
              { id: 'parent' as ViewId, label: 'ولي الأمر', icon: <Users className="h-5 w-5" /> },
            ].map((i) => (
              <button key={i.id} onClick={() => setView(i.id)} className={`flex flex-col items-center gap-1 px-3 py-2.5 text-[10px] font-bold ${view === i.id ? 'text-[#2563EB]' : 'muted'}`}>
                {i.icon}{i.label}
              </button>
            ))}
            <button onClick={() => setDrawer(true)} className="flex flex-col items-center gap-1 px-3 py-2.5 text-[10px] font-bold muted"><Menu className="h-5 w-5" /> المزيد</button>
          </div>
        </nav>
      )}

      {drawer && (
        <div className="fixed inset-0 z-[90] bg-black/50" onClick={() => setDrawer(false)}>
          <div className="absolute top-0 right-0 flex h-full w-[min(85vw,330px)] flex-col overflow-y-auto p-4 shadow-float animate-fadeUp" style={{ background: 'var(--card-bg)' }} onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1220] text-xs font-black text-[#67E8F9]">PP</span><span className="font-display font-extrabold">Physics Pros</span></div>
              <button onClick={() => setDrawer(false)} className="rounded-xl p-2 row-hover" aria-label="إغلاق"><X className="h-5 w-5" /></button>
            </div>
            <div className="mb-5 space-y-1">
              <div className="px-2 text-[11px] font-bold muted">البوابات</div>
              {PORTALS.map((p) => (
                <button key={p.id} onClick={() => { setView(p.id); setDrawer(false); }} className="row-hover flex w-full items-center gap-3 rounded-xl px-2 py-2 text-right">
                  <IconTile icon={p.icon} tone={p.tone} size="sm" /><span className="text-sm font-bold">{p.label}</span>
                </button>
              ))}
            </div>
            <div className="space-y-1">
              <div className="px-2 text-[11px] font-bold muted">أقسام الموقع</div>
              {LANDING_LINKS.map((l) => <button key={l.href} onClick={() => jump(l.href)} className="row-hover w-full rounded-xl px-3 py-2 text-right text-sm font-semibold">{l.label}</button>)}
            </div>
            <div className="mt-auto pt-5 text-[11px] muted">حسابك الحالي: {student.name} · {student.id}</div>
          </div>
        </div>
      )}
    </div>
  );
};
