import React, { useEffect, useRef, useState } from 'react';
import {
  Activity, Award, BookOpen, Building2, CalendarCheck, ChevronDown, ClipboardList,
  CreditCard, GraduationCap, HeartHandshake, HelpCircle, Home, LayoutDashboard,
  Menu, Moon, Shield, Star, Sun, UserCheck, Users, X, Accessibility, QrCode,
  Brain, Video, FileCheck, UserRound, Sparkles, LibraryBig, Settings2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { PastelTone, Role, ViewId } from '../../types';
import { IconTile, TONE } from '../common/UI';

export interface NavItem {
  id: ViewId;
  label: string;
  icon: React.ReactNode;
  tone: PastelTone;
  role?: Role[];
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'student-dashboard', label: 'لوحة الطالب', icon: <LayoutDashboard className="h-5 w-5" />, tone: 'blue', role: ['student'] },
  { id: 'course-player', label: 'الكورسات والدروس', icon: <Video className="h-5 w-5" />, tone: 'violet', role: ['student'] },
  { id: 'activities', label: 'الأنشطة والألعاب', icon: <Sparkles className="h-5 w-5" />, tone: 'apricot', role: ['student'] },
  { id: 'exam', label: 'الامتحانات', icon: <ClipboardList className="h-5 w-5" />, tone: 'pink', role: ['student'] },
  { id: 'assignments', label: 'الواجبات', icon: <FileCheck className="h-5 w-5" />, tone: 'mint', role: ['student'] },
  { id: 'qr-card', label: 'كارنيه QR', icon: <QrCode className="h-5 w-5" />, tone: 'blue', role: ['student'] },
  { id: 'parent-dashboard', label: 'متابعة الأبناء', icon: <Users className="h-5 w-5" />, tone: 'mint', role: ['parent'] },
  { id: 'assessment', label: 'التقييم والخطة الفردية', icon: <Brain className="h-5 w-5" />, tone: 'violet', role: ['parent', 'specialist'] },
  { id: 'consultations', label: 'الاستشارات الأسرية', icon: <HeartHandshake className="h-5 w-5" />, tone: 'pink', role: ['parent'] },
  { id: 'specialist-dashboard', label: 'لوحة الأخصائي', icon: <GraduationCap className="h-5 w-5" />, tone: 'violet', role: ['specialist'] },
  { id: 'directory', label: 'دليل المدرسين والأخصائيين', icon: <UserCheck className="h-5 w-5" />, tone: 'blue' },
  { id: 'training', label: 'دورات بشهادات', icon: <Award className="h-5 w-5" />, tone: 'apricot' },
  { id: 'institution-dashboard', label: 'لوحة المؤسسة', icon: <Building2 className="h-5 w-5" />, tone: 'apricot', role: ['institution'] },
  { id: 'assistant-dashboard', label: 'لوحة المساعد', icon: <ClipboardList className="h-5 w-5" />, tone: 'pink', role: ['assistant'] },
  { id: 'support-fund', label: 'صندوق الدعم المجتمعي', icon: <HeartHandshake className="h-5 w-5" />, tone: 'mint', role: ['support'] },
  { id: 'admin-dashboard', label: 'لوحة الأدمن والأمان', icon: <Shield className="h-5 w-5" />, tone: 'blue', role: ['admin'] },
  { id: 'subscription', label: 'الباقات والاشتراك', icon: <CreditCard className="h-5 w-5" />, tone: 'mint' },
];

const SERVICES_MENU: { id: ViewId; label: string; desc: string; icon: React.ReactNode; tone: PastelTone }[] = [
  { id: 'activities', label: 'أنشطة وألعاب تفاعلية', desc: 'نجوم ومكافآت في ٥ مجالات', icon: <Sparkles className="h-5 w-5" />, tone: 'apricot' },
  { id: 'assessment', label: 'تقييم وخطة لكل طالب', desc: 'استبيان مجاني وبرنامج فردي IEP', icon: <Brain className="h-5 w-5" />, tone: 'violet' },
  { id: 'consultations', label: 'استشارات أولية للأسرة', desc: 'ترشيح حسب المحافظة والتخصص', icon: <HeartHandshake className="h-5 w-5" />, tone: 'pink' },
  { id: 'training', label: 'دورات وورش بشهادات', desc: 'شهادة إتمام PDF تلقائياً', icon: <Award className="h-5 w-5" />, tone: 'blue' },
  { id: 'directory', label: 'اختر أخصائياً أو مدرساً', desc: 'ملف مهني وتقييمات حقيقية', icon: <UserCheck className="h-5 w-5" />, tone: 'mint' },
  { id: 'qr-card', label: 'كارنيه QR والحضور', desc: 'مسح حضور السنتر بالكاميرا', icon: <QrCode className="h-5 w-5" />, tone: 'blue' },
  { id: 'subscription', label: 'الباقات والاشتراك', desc: 'فودافون كاش · إنستاباي · أكواد', icon: <CreditCard className="h-5 w-5" />, tone: 'mint' },
  { id: 'support-fund', label: 'صندوق الدعم المجتمعي', desc: 'طلب منحة بسرية وكرامة', icon: <HeartHandshake className="h-5 w-5" />, tone: 'apricot' },
];

const GATEWAY_MENU: { id: Role; label: string; icon: React.ReactNode; tone: PastelTone; view: ViewId }[] = [
  { id: 'student', label: 'أنا طالب', icon: <GraduationCap className="h-5 w-5" />, tone: 'blue', view: 'student-dashboard' },
  { id: 'parent', label: 'أنا ولي أمر', icon: <Users className="h-5 w-5" />, tone: 'mint', view: 'parent-dashboard' },
  { id: 'specialist', label: 'أخصائي أو مدرس', icon: <BookOpen className="h-5 w-5" />, tone: 'violet', view: 'specialist-dashboard' },
  { id: 'institution', label: 'مدرسة أو مؤسسة', icon: <Building2 className="h-5 w-5" />, tone: 'apricot', view: 'institution-dashboard' },
  { id: 'assistant', label: 'المساعد الإداري', icon: <ClipboardList className="h-5 w-5" />, tone: 'pink', view: 'assistant-dashboard' },
  { id: 'admin', label: 'لوحة المسؤول والأمان', icon: <Shield className="h-5 w-5" />, tone: 'blue', view: 'admin-dashboard' },
];

const ROLE_LABEL: Record<Role, string> = {
  student: 'طالب', parent: 'ولي أمر', specialist: 'أخصائي / مدرس',
  institution: 'مؤسسة', assistant: 'مساعد', support: 'صندوق الدعم', admin: 'مسؤول النظام',
};

interface DropdownProps { label: string; items: { id: string; label: string; desc?: string; icon: React.ReactNode; tone: PastelTone; onClick: () => void }[]; align?: 'right' | 'left' }

const Dropdown: React.FC<DropdownProps> = ({ label, items, align = 'right' }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition sm:text-sm ${open ? 'bg-[#0F172A] text-white dark:bg-[#0EA5E9]' : 'row-hover'}`}>
        {label}<ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className={`absolute top-full z-50 mt-2 w-[min(86vw,340px)] rounded-2xl border p-2 shadow-float animate-fadeUp ${align === 'right' ? 'right-0' : 'left-0'}`}
          style={{ background: 'var(--card-bg)', borderColor: 'var(--border-soft)' }}>
          <div className="max-h-[70vh] space-y-0.5 overflow-y-auto">
            {items.map((it) => (
              <button key={it.id} type="button" onClick={() => { it.onClick(); setOpen(false); }}
                className="row-hover flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-right">
                <IconTile icon={it.icon} tone={it.tone} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">{it.label}</span>
                  {it.desc && <span className="block text-[11px] muted">{it.desc}</span>}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const AppShell: React.FC<{ children: React.ReactNode; onOpenA11y: () => void; onOpenHelp: () => void }> = ({
  children, onOpenA11y, onOpenHelp,
}) => {
  const { role, view, setView, enterRole, goHome, prefs, updatePrefs, student } = useApp();
  const [drawer, setDrawer] = useState(false);

  const roleItems = role ? NAV_ITEMS.filter((n) => !n.role || n.role.includes(role)) : NAV_ITEMS.filter((n) => !n.role);
  const current = NAV_ITEMS.find((n) => n.id === view);
  const bottomItems = roleItems.slice(0, 4);

  useEffect(() => { setDrawer(false); }, [view]);

  return (
    <div className="min-h-screen" style={{ background: 'var(--page-bg)' }}>
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b backdrop-blur-md" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-soft)' }}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setDrawer(true)} className="rounded-xl p-2 row-hover lg:hidden" aria-label="فتح القائمة">
              <Menu className="h-5 w-5" />
            </button>
            <button onClick={goHome} className="flex items-center gap-2.5 text-right" aria-label="الرئيسية">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0F172A] text-lg font-black text-white shadow-sm">م</span>
              <span className="hidden sm:block">
                <span className="block font-display text-base font-extrabold leading-tight">مِداد</span>
                <span className="block text-[10px] muted leading-tight">التعليم المصري المتكامل</span>
              </span>
            </button>
            <nav className="mr-3 hidden items-center gap-1 md:flex">
              <Dropdown label="الخدمات" items={SERVICES_MENU.map((s) => ({ ...s, onClick: () => setView(s.id) }))} />
              <Dropdown label="من أنت؟" items={GATEWAY_MENU.map((g) => ({ ...g, desc: 'الانتقال إلى البوابة', onClick: () => enterRole(g.id, g.view) }))} />
              <button onClick={() => setView('home')} className="rounded-xl px-3 py-2 text-xs font-bold row-hover sm:text-sm">الرئيسية</button>
            </nav>
          </div>

          <div className="flex items-center gap-1.5">
            {role && (
              <button onClick={() => setDrawer(true)} className="hidden items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-bold lg:inline-flex"
                style={{ borderColor: 'var(--border-soft)' }}>
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {ROLE_LABEL[role]}
              </button>
            )}
            <button onClick={() => updatePrefs({ darkMode: !prefs.darkMode })} className="rounded-xl p-2 row-hover" aria-label="الوضع الليلي" title="الوضع الليلي">
              {prefs.darkMode ? <Sun className="h-5 w-5 text-amber-500" /> : <Moon className="h-5 w-5" />}
            </button>
            <button onClick={onOpenA11y} className="rounded-xl p-2 row-hover" aria-label="سهولة الاستخدام" title="لوحة سهولة الاستخدام">
              <Accessibility className="h-5 w-5 text-[#0EA5E9]" />
            </button>
            <button onClick={onOpenHelp} className="rounded-xl p-2 row-hover" aria-label="المساعد الذكي" title="المساعد الذكي">
              <HelpCircle className="h-5 w-5 text-violet-500" />
            </button>
            <button onClick={() => setView('subscription')} className="btn-primary hidden !px-3 !py-2 text-xs sm:inline-flex">
              <CreditCard className="h-4 w-4" /> اشترك الآن
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-3 py-5 sm:px-6">
        {/* Desktop sidebar */}
        {role && (
          <aside className="hidden w-60 shrink-0 lg:block">
            <div className="card-surface sticky top-20 p-3">
              <div className="mb-3 flex items-center gap-2.5 rounded-xl p-2" style={{ background: 'var(--hover-row)' }}>
                <IconTile icon={<UserRound className="h-5 w-5" />} tone="blue" />
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold">{role === 'student' ? student.name : ROLE_LABEL[role]}</div>
                  <div className="truncate text-[10px] muted">{role === 'student' ? student.code : 'حساب مُفعّل'}</div>
                </div>
              </div>
              <div className="space-y-0.5">
                {roleItems.map((it) => (
                  <button key={it.id} onClick={() => setView(it.id)}
                    className={`row-hover flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-right text-sm font-semibold transition ${view === it.id ? 'bg-[#0EA5E9]/10 text-[#0284C7] dark:text-[#7DD3FC]' : ''}`}>
                    <IconTile icon={it.icon} tone={it.tone} size="sm" />
                    <span className="flex-1">{it.label}</span>
                    {view === it.id && <span className="h-1.5 w-1.5 rounded-full bg-[#0EA5E9]" />}
                  </button>
                ))}
              </div>
              <div className="mt-3 border-t pt-3" style={{ borderColor: 'var(--border-soft)' }}>
                <button onClick={goHome} className="row-hover flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-bold">
                  <IconTile icon={<Home className="h-4 w-4" />} tone="apricot" size="sm" /> تغيير البوابة / الرئيسية
                </button>
              </div>
            </div>
          </aside>
        )}

        <main className={`min-w-0 flex-1 ${role ? 'pb-24 lg:pb-4' : ''}`}>
          {view !== 'home' && role && (
            <div className="mb-4 flex items-center gap-2 text-xs muted">
              <button onClick={goHome} className="hover:text-[#0EA5E9]">الرئيسية</button>
              <span>/</span><span>{ROLE_LABEL[role]}</span><span>/</span>
              <span className="font-bold" style={{ color: 'var(--text-main)' }}>{current?.label || 'الصفحة'}</span>
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Mobile bottom nav when inside a role */}
      {role && (
        <nav className="fixed bottom-0 right-0 left-0 z-40 border-t px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
          style={{ background: 'var(--card-bg)', borderColor: 'var(--border-soft)' }}>
          <div className="mx-auto flex max-w-lg items-center justify-around">
            {bottomItems.map((it) => {
              const active = view === it.id;
              return (
                <button key={it.id} onClick={() => setView(it.id)} className="flex min-w-0 flex-col items-center gap-1 px-2 py-2.5">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${active ? `${TONE[it.tone].bg} ${TONE[it.tone].fg}` : 'muted'}`}>
                    {it.icon}
                  </span>
                  <span className={`truncate text-[10px] font-bold ${active ? 'text-[#0284C7] dark:text-[#7DD3FC]' : 'muted'}`}>{it.label}</span>
                </button>
              );
            })}
            <button onClick={() => setDrawer(true)} className="flex flex-col items-center gap-1 px-2 py-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl muted"><Menu className="h-5 w-5" /></span>
              <span className="text-[10px] font-bold muted">المزيد</span>
            </button>
          </div>
        </nav>
      )}

      {/* Mobile / closed-sidebar drawer */}
      {drawer && (
        <div className="fixed inset-0 z-[90] bg-black/50" onClick={() => setDrawer(false)}>
          <div className="absolute top-0 right-0 flex h-full w-[min(84vw,330px)] flex-col overflow-y-auto p-4 shadow-float animate-fadeUp"
            style={{ background: 'var(--card-bg)' }} onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0F172A] font-black text-white">م</span>
                <div><div className="font-display font-extrabold">مِداد</div><div className="text-[10px] muted">{role ? ROLE_LABEL[role] : 'اختر بوابتك'}</div></div>
              </div>
              <button onClick={() => setDrawer(false)} className="rounded-xl p-2 row-hover" aria-label="إغلاق"><X className="h-5 w-5" /></button>
            </div>
            <div className="mb-4 rounded-2xl border p-2" style={{ borderColor: 'var(--border-soft)' }}>
              <div className="px-2 py-1 text-[11px] font-bold muted">الخدمات السريعة</div>
              {SERVICES_MENU.slice(0, 5).map((s) => (
                <button key={s.id} onClick={() => setView(s.id)} className="row-hover flex w-full items-center gap-3 rounded-xl px-2 py-2 text-right">
                  <IconTile icon={s.icon} tone={s.tone} size="sm" /><span className="text-xs font-bold">{s.label}</span>
                </button>
              ))}
            </div>
            <div className="space-y-0.5">
              <div className="px-2 py-1 text-[11px] font-bold muted">التنقل</div>
              {roleItems.map((it) => (
                <button key={it.id} onClick={() => setView(it.id)} className="row-hover flex w-full items-center gap-3 rounded-xl px-2 py-2 text-right">
                  <IconTile icon={it.icon} tone={it.tone} size="sm" /><span className="flex-1 text-sm font-semibold">{it.label}</span>
                </button>
              ))}
            </div>
            <div className="mt-4 border-t pt-3" style={{ borderColor: 'var(--border-soft)' }}>
              <div className="mb-2 px-2 text-[11px] font-bold muted">تبديل البوابة</div>
              <div className="grid grid-cols-2 gap-1.5">
                {GATEWAY_MENU.map((g) => (
                  <button key={g.id} onClick={() => enterRole(g.id, g.view)} className="row-hover flex items-center gap-2 rounded-xl border p-2 text-right"
                    style={{ borderColor: 'var(--border-soft)' }}>
                    <IconTile icon={g.icon} tone={g.tone} size="sm" /><span className="text-[11px] font-bold">{g.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
