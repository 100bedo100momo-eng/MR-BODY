"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Loader2, UploadCloud, Download, Eye } from "lucide-react";
import type { Material, MaterialCategory } from "@/lib/types";
import { MATERIAL_LABELS, formatBytes, formatDate } from "@/lib/utils";
import { PrimaryButton, Input, Select } from "./ui";

// رفع الملازم والبوسترات PDF + قائمة المكتبة
export function MaterialsManager({ materials }: { materials: Material[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [gradeLevel, setGradeLevel] = useState("الثالث الإعدادي");
  const [category, setCategory] = useState<MaterialCategory>("booklet");
  const [weekNumber, setWeekNumber] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function upload() {
    if (!title.trim() || !file) return;
    setBusy(true);
    setMsg("");
    try {
      const form = new FormData();
      form.append("title", title);
      form.append("gradeLevel", gradeLevel);
      form.append("category", category);
      form.append("weekNumber", weekNumber);
      form.append("file", file);
      const res = await fetch("/api/materials", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "فشل الرفع");
      setMsg("تم رفع الملزمة بنجاح — متاحة الآن للطلاب");
      setTitle("");
      setFile(null);
      router.refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "فشل الرفع");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-brand-900/10 bg-mint/60 p-4">
        <div className="mb-3 text-sm font-extrabold text-brand-900">رفع ملزمة / بوستر جديد (PDF)</div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="العنوان" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثال: ملزمة الأسبوع 13" />
          <Select label="الصف الدراسي" value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)}>
            <option>الثالث الإعدادي</option>
            <option>الثاني الإعدادي</option>
            <option>الأول الإعدادي</option>
            <option>الأول الثانوي</option>
            <option>الثاني الثانوي</option>
            <option>الثالث الثانوي</option>
          </Select>
          <Select label="النوع" value={category} onChange={(e) => setCategory(e.target.value as MaterialCategory)}>
            {Object.entries(MATERIAL_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </Select>
          <Input label="رقم الأسبوع (اختياري)" type="number" min={1} value={weekNumber} onChange={(e) => setWeekNumber(e.target.value)} placeholder="12" />
        </div>

        <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-700/30 bg-white px-4 py-4 font-bold text-brand-800 transition hover:border-Chem-bright"
        >
          <UploadCloud className="h-5 w-5" />
          {file ? file.name : "اختر ملف PDF"}
        </button>

        <PrimaryButton onClick={upload} disabled={busy || !title.trim() || !file} className="mt-3 w-full">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileText className="h-5 w-5" />}
          رفع الملزمة
        </PrimaryButton>
        {msg && <div className="mt-3 rounded-2xl border border-Chem/40 bg-Chem/10 px-4 py-2.5 text-sm font-bold text-brand-800">{msg}</div>}
      </div>

      <ul className="space-y-3">
        {materials.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-900/8 bg-mint/50 p-4">
            <div className="min-w-0">
              <div className="truncate font-bold text-brand-950">{m.title}</div>
              <div className="text-xs text-charcoal/50">
                {MATERIAL_LABELS[m.category]} · {m.gradeLevel}
                {m.weekNumber ? ` · الأسبوع ${m.weekNumber}` : ""} · {formatDate(m.createdAt)}
                {m.fileSize ? ` · ${formatBytes(m.fileSize)}` : ""}
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <a href={m.filePath} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-brand-800 px-3 py-2 text-xs font-bold text-white transition hover:bg-brand-700">
                <Eye className="h-4 w-4" /> معاينة
              </a>
              <a href={m.filePath} download className="inline-flex items-center gap-1.5 rounded-xl border border-brand-900/15 bg-white px-3 py-2 text-xs font-bold text-brand-900 transition hover:bg-mint">
                <Download className="h-4 w-4" /> تحميل
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
