"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, CheckCircle2, ImagePlus, Sparkles } from "lucide-react";
import { compressImageToWebP } from "@/lib/image";
import { formatBytes, todayISO } from "@/lib/utils";
import { PrimaryButton, Input } from "./ui";

// رفع واجب مع ضغط تلقائي إلى WebP داخل المتصفح قبل الرفع (Zero-Bloat Storage)
export function HomeworkUploader() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState(todayISO());
  const [preview, setPreview] = useState<string | null>(null);
  const [stats, setStats] = useState<{ original: number; compressed: number; savings: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [compressedFile, setCompressedFile] = useState<File | null>(null);

  async function onPick(file: File | undefined) {
    if (!file) return;
    setError("");
    setDone(false);
    setBusy(true);
    try {
      const result = await compressImageToWebP(file);
      const webpFile = new File([result.blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: result.mime });
      setCompressedFile(webpFile);
      setStats({ original: result.originalBytes, compressed: result.compressedBytes, savings: result.savingsPct });
      setPreview(URL.createObjectURL(result.blob));
    } catch {
      setError("تعذر ضغط الصورة — جرّب صورة أخرى");
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    if (!compressedFile) return;
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("title", title || "واجب");
      form.append("dueDate", dueDate);
      form.append("file", compressedFile);
      form.append("originalBytes", String(stats?.original ?? compressedFile.size));
      const res = await fetch("/api/homework/submit", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "فشل الرفع");
      setDone(true);
      setTitle("");
      setPreview(null);
      setCompressedFile(null);
      setStats(null);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "فشل الرفع");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label="عنوان الواجب" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثال: واجب التركيب الذري" />
        <Input label="تاريخ التسليم" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </div>

      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onPick(e.target.files?.[0])} />

      {!preview ? (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex w-full flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-brand-700/30 bg-mint/60 px-6 py-8 text-brand-800 transition hover:border-Chem-bright hover:bg-Chem/10"
        >
          <ImagePlus className="h-9 w-9" />
          <span className="font-extrabold">صوّر الواجب أو اختر صورة</span>
          <span className="text-sm text-charcoal/55">تُضغط تلقائياً إلى WebP قبل الرفع لتوفير المساحة والوقت</span>
        </button>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-brand-900/10">
          <img src={preview} alt="معاينة الواجب" className="max-h-64 w-full object-contain bg-white" />
          {stats && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-brand-900 px-4 py-3 text-sm font-bold text-white">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-Chem" />
                {formatBytes(stats.original)} ← {formatBytes(stats.compressed)}
              </span>
              <span className="rounded-full bg-Chem px-2.5 py-0.5 text-xs text-brand-950">وفّرت {stats.savings}% من الحجم</span>
            </div>
          )}
        </div>
      )}

      {error && <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{error}</div>}
      {done && (
        <div className="flex items-center gap-2 rounded-2xl border border-Chem/40 bg-Chem/10 px-4 py-3 text-sm font-bold text-brand-800">
          <CheckCircle2 className="h-5 w-5" />
          تم تسليم الواجب بنجاح! مستر بودي هيراجعه قريباً.
        </div>
      )}

      <div className="flex gap-2">
        <PrimaryButton onClick={submit} disabled={busy || !compressedFile} className="flex-1">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
          تسليم الواجب
        </PrimaryButton>
        {preview && (
          <button
            type="button"
            onClick={() => { setPreview(null); setCompressedFile(null); setStats(null); }}
            className="rounded-2xl border border-brand-900/15 bg-white px-4 font-bold text-brand-900"
          >
            تغيير الصورة
          </button>
        )}
      </div>
      <p className="text-center text-xs text-charcoal/45">
        بعد مراجعة المدرس تُحذف الصورة نهائياً من التخزين ويبقى سجل التسليم فقط — Zero-Bloat Storage
      </p>
    </div>
  );
}
