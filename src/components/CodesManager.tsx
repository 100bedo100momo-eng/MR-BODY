"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Copy, Check, Ban, Loader2, GraduationCap, Users, UserRound, ShieldCheck } from "lucide-react";
import type { AccessCode, Student } from "@/lib/types";
import { ADMIN_CODE, ROLE_LABELS } from "@/lib/utils";
import { PrimaryButton, Select } from "./ui";

const PERMISSION_LABELS: Record<string, string> = {
  grades: "الدرجات",
  attendance: "الحضور",
  behavior: "التقييم السلوكي",
  homework: "الواجبات",
  materials: "الملازم",
  summary_whatsapp: "ملخص واتساب",
};

// إدارة أكواد الدخول + صلاحيات ولي الأمر
export function CodesManager({ codes, students, isAdmin = false }: { codes: AccessCode[]; students: Student[]; isAdmin?: boolean }) {
  const router = useRouter();
  const [role, setRole] = useState<"admin" | "teacher" | "student" | "parent">("student");
  const [studentId, setStudentId] = useState("");
  const [perms, setPerms] = useState<Record<string, boolean>>({ grades: true, attendance: true, behavior: true, homework: true, materials: true, summary_whatsapp: true });
  const [busy, setBusy] = useState(false);
  const [newCode, setNewCode] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  async function generate() {
    setBusy(true);
    setNewCode(null);
    try {
      const res = await fetch("/api/codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, studentId: studentId || null, permissions: role === "parent" ? perms : undefined }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "فشل التوليد");
      setNewCode(json.code.code);
      router.refresh();
    } catch {
      setNewCode(null);
    } finally {
      setBusy(false);
    }
  }

  async function deactivate(id: string) {
    await fetch("/api/codes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "deactivate", id }),
    });
    router.refresh();
  }

  function copy(code: string) {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(code);
    setTimeout(() => setCopied(null), 1500);
  }

  const studentName = (id?: string | null) => students.find((s) => s.id === id)?.name ?? "—";

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-brand-900/10 bg-mint/60 p-4">
        <div className="mb-3 text-sm font-extrabold text-brand-900">توليد كود دخول جديد</div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Select label="نوع الحساب" value={role} onChange={(e) => setRole(e.target.value as "admin" | "teacher" | "student" | "parent")}>
            {isAdmin && <option value="admin">مدير (كل الصلاحيات)</option>}
            <option value="teacher">مدرس</option>
            <option value="student">طالب</option>
            <option value="parent">ولي أمر</option>
          </Select>
          <Select label={role === "student" ? "الطالب" : "ربط ولي الأمر بابنه"} value={studentId} onChange={(e) => setStudentId(e.target.value)}>
            <option value="">بدون ربط</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </Select>
          <div className="flex items-end">
            <PrimaryButton onClick={generate} disabled={busy} className="w-full">
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <KeyRound className="h-5 w-5" />}
              توليد الكود
            </PrimaryButton>
          </div>
        </div>

        {role === "parent" && (
          <div className="mt-4">
            <div className="mb-2 text-xs font-extrabold text-brand-900">صلاحيات ولي الأمر — ماذا يمكنه رؤيته؟</div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(PERMISSION_LABELS).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPerms((p) => ({ ...p, [key]: !p[key] }))}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-bold transition ${perms[key] ? "border-Chem-bright bg-Chem/15 text-brand-800" : "border-brand-900/15 bg-white text-charcoal/50"}`}
                >
                  {perms[key] ? "✓ " : ""}{label}
                </button>
              ))}
            </div>
          </div>
        )}

        {newCode && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-900 px-4 py-3 text-white">
            <div>
              <div className="text-xs text-Chem-soft/80">الكود الجديد — انسخه وشاركه الآن (لن يظهر مرة أخرى)</div>
              <div dir="ltr" className="font-mono text-xl font-black tracking-widest text-Chem">{newCode}</div>
            </div>
            <button onClick={() => copy(newCode)} className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm font-bold transition hover:bg-white/20">
              {copied === newCode ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              نسخ
            </button>
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-brand-900/10">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="bg-brand-900 text-white">
              <th className="px-4 py-3 text-right font-bold">النوع</th>
              <th className="px-4 py-3 text-right font-bold">مرتبط بـ</th>
              <th className="px-4 py-3 text-center font-bold">آخر 4 خانات</th>
              <th className="px-4 py-3 text-center font-bold">الحالة</th>
              <th className="px-4 py-3 text-center font-bold">إجراء</th>
            </tr>
          </thead>
          <tbody>
            {codes.map((c) => (
              <tr key={c.id} className="border-t border-brand-900/5 odd:bg-mint/40">
                <td className="px-4 py-2.5">
                  <span className="inline-flex items-center gap-1.5 font-bold text-brand-950">
                    {c.role === "admin" ? <ShieldCheck className="h-4 w-4" /> : c.role === "teacher" ? <UserRound className="h-4 w-4" /> : c.role === "student" ? <GraduationCap className="h-4 w-4" /> : <Users className="h-4 w-4" />}
                    {ROLE_LABELS[c.role]}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-charcoal/70">{c.studentId ? studentName(c.studentId) : "—"}</td>
                <td className="px-4 py-2.5 text-center font-mono font-bold text-brand-900">•••{c.hint}</td>
                <td className="px-4 py-2.5 text-center">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${c.isActive ? "bg-Chem/15 text-brand-800" : "bg-red-50 text-red-500"}`}>
                    {c.isActive ? "نشط" : "موقوف"}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-center">
                  {c.isActive && c.code !== ADMIN_CODE && c.id !== "code-admin" && (
                    <button onClick={() => deactivate(c.id)} className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-100">
                      <Ban className="h-3.5 w-3.5" /> إيقاف
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
