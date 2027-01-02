import Link from "next/link";
import { BrandMark } from "./Mascot";
import { LogoutButton } from "./LogoutButton";
import type { Role } from "@/lib/types";

const ROLE_LABEL: Record<Role, string> = {
  admin: "لوحة الإدارة — كل الصلاحيات",
  teacher: "لوحة المدرس",
  student: "لوحة الطالب",
  parent: "بوابة ولي الأمر",
};

const NAV: Record<"admin" | "teacher", { href: string; label: string }[]> = {
  admin: [
    { href: "/admin", label: "إنشاء الحسابات" },
    { href: "/teacher/homework", label: "تصحيح الواجب" },
    { href: "/teacher", label: "لوحة الإدارة" },
    { href: "/student", label: "الطالب" },
    { href: "/parent", label: "ولي الأمر" },
  ],
  teacher: [{ href: "/teacher/homework", label: "تصحيح الواجب" }],
};

export function DashboardHeader({ name, role, demo = false }: { name: string; role: Role; demo?: boolean }) {
  const links = role === "admin" ? NAV.admin : role === "teacher" ? NAV.teacher : null;

  return (
    <header className="sticky top-0 z-40 border-b border-brand-900/10 bg-mint/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <img src="/icon-192.png" alt="MR-BODY" className="h-9 w-9 rounded-xl shadow-soft" />
          <div className="leading-tight">
            <BrandMark size="sm" />
            <div className="text-[11px] font-bold text-charcoal/50">{ROLE_LABEL[role]}</div>
          </div>
        </Link>
        <div className="flex items-center gap-3">
          {links && (
            <nav className="hidden items-center gap-1 rounded-full bg-white p-1 shadow-card md:flex" aria-label="التنقل">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="rounded-full px-3 py-1.5 text-xs font-bold text-brand-900 transition hover:bg-mint">
                  {l.label}
                </Link>
              ))}
            </nav>
          )}
          {demo && (
            <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-extrabold text-amber-800">
              تجريبي — بيانات وهمية
            </span>
          )}
          <span className="hidden rounded-full bg-white px-3.5 py-1.5 text-sm font-bold text-brand-900 shadow-card sm:block">
            {name}
          </span>
          <LogoutButton />
        </div>
      </div>
      {demo && (
        <div className="border-t border-amber-200/70 bg-amber-50 px-4 py-1.5 text-center text-xs font-bold text-amber-800">
          وضع التجربة فقط — البيانات الظاهرة وهمية، والحسابات الحقيقية تبدأ بقاعدة نظيفة
        </div>
      )}
      {links && (
        <nav className="flex flex-wrap items-center justify-center gap-2 border-t border-brand-900/5 px-4 py-2 md:hidden" aria-label="التنقل">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-full bg-white px-3 py-1 text-xs font-bold text-brand-900">
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
