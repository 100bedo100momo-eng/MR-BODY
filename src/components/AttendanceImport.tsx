"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileSpreadsheet, Loader2, CheckCircle2, Link2 } from "lucide-react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import type { Student } from "@/lib/types";
import { todayISO } from "@/lib/utils";
import { PrimaryButton, Input, Select } from "./ui";

type ParsedRow = { studentId: string; date: string; status: "present" | "absent" | "late" | "excused"; notes?: string };

// استيراد الحضور من Excel/CSV (برنامج حصصي) + مزامنة API
export function AttendanceImport({ students }: { students: Student[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [date, setDate] = useState(todayISO());
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [syncMsg, setSyncMsg] = useState("");

  const nameToId = new Map(students.map((s) => [s.name.trim(), s.id]));
  const extToId = new Map(students.filter((s) => s.externalLmsId).map((s) => [String(s.externalLmsId), s.id]));

  function parseRows(raw: Record<string, unknown>[]) {
    const out: ParsedRow[] = [];
    for (const r of raw) {
      const name = String(r["الاسم"] ?? r["name"] ?? r["student_name"] ?? "").trim();
      const ext = String(r["الكود"] ?? r["external_student_id"] ?? r["id"] ?? "").trim();
      const statusRaw = String(r["الحالة"] ?? r["status"] ?? "").trim().toLowerCase();
      const studentId = nameToId.get(name) ?? extToId.get(ext);
      if (!studentId) continue;
      let status: ParsedRow["status"] = "present";
      if (["absent", "غائب", "غياب"].includes(statusRaw)) status = "absent";
      else if (["late", "متأخر", "تأخر"].includes(statusRaw)) status = "late";
      else if (["excused", "غائب بعذر", "بعذر"].includes(statusRaw)) status = "excused";
      out.push({ studentId, date, status });
    }
    setRows(out);
    setMsg(out.length ? `تم التعرف على ${out.length} سجل — اضغط "استيراد" للحفظ` : "لم يتم التعرف على سجلات — تأكد من أعمدة: الاسم / الحالة");
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    setMsg("");
    if (file.name.toLowerCase().endsWith(".csv")) {
      const text = await file.text();
      const parsed = Papa.parse<Record<string, unknown>>(text, { header: true, skipEmptyLines: true });
      parseRows(parsed.data);
    } else {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
      parseRows(json);
    }
  }

  async function importRows() {
    setBusy(true);
    try {
      const res = await fetch("/api/attendance/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ records: rows, source: "csv" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "فشل الاستيراد");
      setMsg(`تم استيراد ${json.imported} سجل حضور بنجاح`);
      setRows([]);
      router.refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "فشل الاستيراد");
    } finally {
      setBusy(false);
    }
  }

  async function syncHossasi() {
    setSyncMsg("جارٍ المزامنة مع حصصي...");
    try {
      const res = await fetch("/api/hossasi/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_date: date, records: [] }),
      });
      const json = await res.json();
      setSyncMsg(res.ok ? `المزامنة جاهزة — تم استلام ${json.rows_received ?? 0} سجل من حصصي` : "تعذر الاتصال بحصصي — تأكد من مفتاح API");
    } catch {
      setSyncMsg("تعذر الاتصال بحصصي");
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label="تاريخ الحصة" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <Select label="مصدر البيانات">
          <option>Excel / CSV من برنامج حصصي</option>
          <option>مزامنة API تلقائية مع حصصي</option>
        </Select>
      </div>

      <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="flex w-full flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-brand-700/30 bg-mint/60 px-6 py-7 text-brand-800 transition hover:border-Chem-bright hover:bg-Chem/10"
      >
        <FileSpreadsheet className="h-8 w-8" />
        <span className="font-extrabold">اسحب ملف Excel/CSV من حصصي أو اضغط للاختيار</span>
        <span className="text-xs text-charcoal/55">الأعمدة المطلوبة: الاسم (أو الكود) + الحالة (حاضر / غائب / متأخر / غائب بعذر)</span>
      </button>

      {msg && (
        <div className="flex items-center gap-2 rounded-2xl border border-Chem/40 bg-Chem/10 px-4 py-3 text-sm font-bold text-brand-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" /> {msg}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <PrimaryButton onClick={importRows} disabled={busy || rows.length === 0} className="flex-1">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileSpreadsheet className="h-5 w-5" />}
          استيراد {rows.length} سجل
        </PrimaryButton>
        <button
          onClick={syncHossasi}
          className="inline-flex items-center gap-2 rounded-2xl border border-brand-900/15 bg-white px-5 py-3 font-bold text-brand-900 transition hover:bg-mint"
        >
          <Link2 className="h-5 w-5" /> مزامنة حصصي API
        </button>
      </div>
      {syncMsg && <p className="text-center text-xs font-bold text-charcoal/55">{syncMsg}</p>}
    </div>
  );
}
