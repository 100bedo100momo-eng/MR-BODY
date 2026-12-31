import Link from "next/link";
import { BrandMark } from "./Mascot";
import { LogoutButton } from "./LogoutButton";
import type { Role } from "@/lib/types";

const ROLE_LABEL: Record<Role, string> = {
  teacher: "لوحة المدرس",
  student: "لوحة الطالب",
  parent: "بوابة ولي الأمر",
};

export function DashboardHeader({ name, role }: { name: string; role: Role }) {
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
          <span className="hidden rounded-full bg-white px-3.5 py-1.5 text-sm font-bold text-brand-900 shadow-card sm:block">
            {name}
          </span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
