"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Trash2, ImageOff } from "lucide-react";
import type { Homework } from "@/lib/types";
import { formatDate, formatBytes } from "@/lib/utils";
import { EmptyState } from "./ui";

// قائمة مراجعة الواجبات: فتح الصورة ثم "تمت المراجعة" يحذفها نهائياً (Zero-Bloat)
export function HomeworkReviewQueue({ homework, studentNames }: { homework: Homework[]; studentNames: Record<string, string> }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [scores, setScores] = useState<Record<string, string>>({});
  const [feedbacks, setFeedbacks] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");

  const queue = homework.filter((h) => h.status === "submitted" || h.status === "late");

  async function review(id: string) {
    setBusyId(id);
    setMsg("");
    try {
      const res = await fetch("/api/homework/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          homeworkId: id,
          score: scores[id] ? Number(scores[id]) : null,
          feedback: feedbacks[id] || null,
        }),
      });
      if (!res.ok) throw new Error("فشل الحفظ");
      setMsg("تمت المراجعة وحُذفت الصورة نهائياً من التخزين — Zero-Bloat Storage");
      router.refresh();
    } catch {
      setMsg("حدث خطأ أثناء المراجعة");
    } finally {
      setBusyId(null);
    }
  }

  if (queue.length === 0) {
    return <EmptyState title="لا توجد واجبات بانتظار المراجعة" hint="عند تسليم الطلاب واجباتهم ستظهر هنا فوراً" />;
  }

  return (
    <div className="space-y-4">
      {msg && <div className="rounded-2xl border border-Chem/40 bg-Chem/10 px-4 py-3 text-sm font-bold text-brand-800">{msg}</div>}
      {queue.map((h) => (
        <div key={h.id} className="overflow-hidden rounded-3xl border border-brand-900/10 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-mint px-4 py-3">
            <div>
              <div className="font-extrabold text-brand-950">{h.title}</div>
              <div className="text-xs text-charcoal/55">
                {studentNames[h.studentId] ?? "طالب"} · الاستحقاق {formatDate(h.dueDate)}
                {h.originalBytes && h.imageBytes && (
                  <span> · {formatBytes(h.originalBytes)} ← {formatBytes(h.imageBytes)} (WebP)</span>
                )}
              </div>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-black ${h.status === "late" ? "bg-red-100 text-red-600" : "bg-sky-100 text-sky-700"}`}>
              {h.status === "late" ? "متأخر" : "جديد"}
            </span>
          </div>

          {h.imagePath ? (
            <img src={h.imagePath} alt="صورة الواجب" className="max-h-80 w-full object-contain bg-white" />
          ) : (
            <div className="flex items-center justify-center gap-2 bg-white px-4 py-8 text-sm font-bold text-charcoal/50">
              <ImageOff className="h-5 w-5" /> لا توجد صورة مرفقة
            </div>
          )}

          <div className="grid gap-3 border-t border-brand-900/10 bg-white p-4 sm:grid-cols-[120px_1fr_auto]">
            <input
              type="number"
              min={0}
              max={100}
              placeholder="الدرجة"
              value={scores[h.id] ?? ""}
              onChange={(e) => setScores((s) => ({ ...s, [h.id]: e.target.value }))}
              className="rounded-2xl border border-brand-900/15 px-3 py-2.5 text-center font-bold outline-none focus:border-Chem-bright"
            />
            <input
              type="text"
              placeholder="ملاحظة سريعة (اختياري)"
              value={feedbacks[h.id] ?? ""}
              onChange={(e) => setFeedbacks((s) => ({ ...s, [h.id]: e.target.value }))}
              className="rounded-2xl border border-brand-900/15 px-3 py-2.5 outline-none focus:border-Chem-bright"
            />
            <button
              onClick={() => review(h.id)}
              disabled={busyId === h.id}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-Chem-bright px-5 py-2.5 font-extrabold text-brand-950 transition hover:brightness-105 disabled:opacity-50"
            >
              {busyId === h.id ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />}
              تمت المراجعة
            </button>
          </div>
          <div className="flex items-center gap-1.5 bg-white px-4 pb-3 text-[11px] font-bold text-charcoal/45">
            <Trash2 className="h-3.5 w-3.5" />
            عند الضغط على "تمت المراجعة" تُحذف الصورة نهائياً من التخزين ويبقى السجل فقط
          </div>
        </div>
      ))}
    </div>
  );
}
