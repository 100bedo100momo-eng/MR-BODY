"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink as ExternalLinkIcon, Plus, Trash2, Loader2, Video, ClipboardList, Calendar } from "lucide-react";
import type { ExternalLink } from "@/lib/types";
import { EmptyState, Input, PrimaryButton, Select } from "./ui";

const GRADES = ["الكل", "الأول الإعدادي", "الثاني الإعدادي", "الثالث الإعدادي", "الأول الثانوي", "الثاني الثانوي", "الثالث الثانوي"];

export function ExternalLinksManager({ links, readOnly = false }: { links: ExternalLink[]; readOnly?: boolean }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"exam" | "live">("exam");
  const [url, setUrl] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, type, url, gradeLevel, scheduledAt }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "تعذر الحفظ");
      setTitle("");
      setUrl("");
      setScheduledAt("");
      router.refresh();
    } catch (err: any) {
      setError(err?.message ?? "تعذر الحفظ");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    await fetch(`/api/links?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    router.refresh();
  }

  if (links.length === 0 && readOnly) {
    return <EmptyState title="لا توجد امتحانات أو لايفات مضافة بعد" hint="سيظهر هنا أي رابط يضيفه المدرس أو الإدارة" />;
  }

  return (
    <div className="space-y-5">
      {!readOnly && (
        <form onSubmit={add} className="space-y-3 rounded-3xl border border-brand-900/10 bg-mint/60 p-4">
          <div className="text-sm font-extrabold text-brand-900">إضافة رابط امتحان أو لايف من موقع الامتحانات</div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="العنوان" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="امتحان الأسبوع الخامس / لايف مراجعة" required />
            <Select label="النوع" value={type} onChange={(e) => setType(e.target.value as "exam" | "live")}>
              <option value="exam">امتحان</option>
              <option value="live">لايف مباشر</option>
            </Select>
            <Input label="الرابط (URL)" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." dir="ltr" required />
            <Select label="الصف" value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value === "الكل" ? "" : e.target.value)}>
              {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
            </Select>
            <Input label="الموعد (اختياري)" type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
            <div className="flex items-end">
              <PrimaryButton type="submit" disabled={busy || !title.trim() || !url.trim()} className="w-full">
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />}
                إضافة الرابط
              </PrimaryButton>
            </div>
          </div>
          {error && <p className="text-sm font-bold text-red-600">{error}</p>}
        </form>
      )}

      {links.length === 0 ? (
        <EmptyState title="لا توجد روابط بعد" hint="أضف رابط امتحان أو لايف من النموذج فوق" />
      ) : (
        <div className="space-y-2.5">
          {links.map((l) => (
            <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-900/10 bg-white px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${l.type === "live" ? "bg-red-50 text-red-600" : "bg-Chem/15 text-brand-800"}`}>
                  {l.type === "live" ? <Video className="h-5 w-5" /> : <ClipboardList className="h-5 w-5" />}
                </div>
                <div className="min-w-0">
                  <div className="truncate font-extrabold text-brand-950">{l.title}</div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal/50">
                    <span>{l.type === "live" ? "لايف مباشر" : "امتحان"}</span>
                    {l.gradeLevel ? <span>· {l.gradeLevel}</span> : <span>· لكل الصفوف</span>}
                    {l.scheduledAt && <span className="inline-flex items-center gap-1">· <Calendar className="h-3 w-3" /> {l.scheduledAt.replace("T", " ")}</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brand-800"
                >
                  <ExternalLinkIcon className="h-3.5 w-3.5" /> فتح
                </a>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => remove(l.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> حذف
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
