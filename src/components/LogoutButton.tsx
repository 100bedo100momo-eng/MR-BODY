"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/login");
        router.refresh();
      }}
      className={`inline-flex items-center gap-2 rounded-2xl border border-brand-900/15 bg-white px-4 py-2 text-sm font-bold text-brand-900 transition hover:bg-mint ${className ?? ""}`}
    >
      <LogOut className="h-4 w-4" />
      تسجيل الخروج
    </button>
  );
}
