"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, UserRound, GraduationCap, Users } from "lucide-react";
import { Mascot, BrandMark } from "./Mascot";
import { PrimaryButton, Input } from "./ui";
import { detectRoleFromCode, ROLE_LABELS } from "@/lib/utils";
import type { Role } from "@/lib/types";

// أكواد تجريبية للتجربة فقط — لا تشمل كود الإدارة السري
const DEMO_CODES: { code: string; role: Role; label: string; icon: React.ReactNode }[] = [
  { code: "MRB-T-000001", role: "teacher", label: "المدرس", icon: <UserRound className="h-4 w-4" /> },
  { code: "MRB-ST-000001", role: "student", label: "الطالب", icon: <GraduationCap className="h-4 w-4" /> },
  { code: "MRB-P-000001", role: "parent", label: "ولي الأمر", icon: <Users className="h-4 w-4" /> },
];

export function LoginForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const detected = detectRoleFromCode(code);

  async function submit(e: React.FormEvent, preset?: string) {
    e.preventDefault();
    const value = (preset ?? code).trim().toUpperCase();
    if (!value) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: value }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "تعذر تسجيل الدخول");
        setLoading(false);
        return;
      }
      router.push(json.redirect ?? "/");
      router.refresh();
    } catch {
      setError("حدث خطأ في الاتصال، حاول مرة أخرى");
    }
  }

  return (
    <div className="bg-grid-mint relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="bubble left-[10%] top-[15%] h-24 w-24" />
      <div className="bubble right-[8%] bottom-[12%] h-20 w-20" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-2 flex justify-center">
          <Mascot message="أدخل كود الدخول الخاص بيك وهنتوجّه لصفحتك فوراً!" size={150} />
        </div>

        <div className="rounded-4xl border border-brand-900/5 bg-white p-7 shadow-soft">
          <div className="mb-6 text-center">
            <BrandMark size="lg" />
            <p className="mt-1 text-sm text-charcoal/55">تسجيل دخول موحد — المدرس / الطالب / ولي الأمر</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <Input
              label="كود الدخول"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="MRB-ST-XXXXXX"
              dir="ltr"
              className="text-center font-mono text-lg tracking-widest"
              autoComplete="off"
              autoFocus
            />

            {detected && (
              <div className="flex items-center justify-center gap-2 rounded-2xl bg-Chem/10 px-4 py-2 text-sm font-bold text-brand-800">
                <KeyRound className="h-4 w-4" />
                تم التعرف على نوع الحساب: {ROLE_LABELS[detected]}
              </div>
            )}

            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm font-bold text-red-600">
                {error}
              </div>
            )}

            <PrimaryButton type="submit" disabled={loading || !code.trim()} className="w-full py-3.5 text-lg">
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <KeyRound className="h-5 w-5" />}
              دخول
            </PrimaryButton>
          </form>

          <div className="mt-6 border-t border-dashed border-brand-900/10 pt-5">
            <p className="mb-3 text-center text-xs font-bold text-charcoal/50">أكواد تجريبية للتجربة فقط:</p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_CODES.map((d) => (
                <button
                  key={d.code}
                  type="button"
                  onClick={(e) => submit(e, d.code)}
                  disabled={loading}
                  className="flex flex-col items-center gap-1 rounded-2xl border border-brand-900/10 bg-mint px-2 py-3 text-center text-xs font-bold text-brand-900 transition hover:border-Chem-bright hover:bg-Chem/10 disabled:opacity-50"
                >
                  {d.icon}
                  {d.label}
                  <span dir="ltr" className="font-mono text-[10px] text-charcoal/50">{d.code}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-charcoal/45">
            كود المدرس يختلف عن كود الطالب وكود ولي الأمر — يُنشئها المدرس من لوحة التحكم
          </p>
        </div>

        <p className="mt-4 text-center text-xs text-charcoal/45"> MR-BODY © 2026</p>
      </div>
    </div>
  );
}
