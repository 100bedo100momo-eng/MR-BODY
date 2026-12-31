"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Loader2 } from "lucide-react";
import type { Student, WeeklyExam, ExamGrade } from "@/lib/types";
import { todayISO } from "@/lib/utils";
import { PrimaryButton, Input, Select, GhostButton } from "./ui";

// إدخال درجات الامتحانات الأسبوعية + إنشاء امتحان جديد
export function GradesEntry({ students, exams, grades }: { students: Student[]; exams: WeeklyExam[]; grades: ExamGrade[] }) {
  const router = useRouter();
  const [examId, setExamId] = useState(exams[exams.length - 1]?.id ?? "");
  const [scores, setScores] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState(todayISO());
  const [creating, setCreating] = useState(false);

  const gradeOf = (studentId: string) => grades.find((g) => g.examId === examId && g.studentId === studentId);

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      const payload = students
        .map((s) => ({ examId, studentId: s.id, score: scores[s.id] ? Number(scores[s.id]) : gradeOf(s.id)?.score, maxScore: 100 }))
        .filter((g) => g.score != null);
      const res = await fetch("/api/grades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "saveGrades", grades: payload }),
      });
      if (!res.ok) throw new Error("فشل الحفظ");
      setMsg("تم حفظ الدرجات بنجاح — ستظهر فوراً للطلاب وأولياء الأمور");
      router.refresh();
    } catch {
      setMsg("حدث خطأ أثناء الحفظ");
    } finally {
      setBusy(false);
    }
  }

  async function createExam() {
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/grades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "createExam", title: newTitle, date: newDate, gradeLevel: "الثالث الإعدادي" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "فشل الإنشاء");
      setExamId(json.exam.id);
      setNewTitle("");
      router.refresh();
    } catch {
      setMsg("تعذر إنشاء الامتحان");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <Select label="اختر الامتحان" value={examId} onChange={(e) => setExamId(e.target.value)}>
          {exams.map((e) => (
            <option key={e.id} value={e.id}>{e.title} — {e.date}</option>
          ))}
        </Select>
        <PrimaryButton onClick={save} disabled={busy || !examId}>
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
          حفظ الدرجات
        </PrimaryButton>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-brand-900/10">
        <table className="w-full min-w-[420px] text-sm">
          <thead>
            <tr className="bg-brand-900 text-white">
              <th className="px-4 py-3 text-right font-bold">الطالب</th>
              <th className="px-4 py-3 text-center font-bold">الدرجة / 100</th>
              <th className="px-4 py-3 text-center font-bold">النسبة</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => {
              const existing = gradeOf(s.id);
              const val = scores[s.id] ?? (existing ? String(existing.score) : "");
              const pct = val ? Number(val) : null;
              return (
                <tr key={s.id} className="border-t border-brand-900/5 odd:bg-mint/40">
                  <td className="px-4 py-2.5 font-bold text-brand-950">{s.name}</td>
                  <td className="px-4 py-2.5 text-center">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={val}
                      onChange={(e) => setScores((sc) => ({ ...sc, [s.id]: e.target.value }))}
                      className="w-20 rounded-xl border border-brand-900/15 px-2 py-1.5 text-center font-bold outline-none focus:border-Chem-bright"
                    />
                  </td>
                  <td className={`px-4 py-2.5 text-center font-black ${pct == null ? "text-charcoal/30" : pct >= 90 ? "text-gold" : pct >= 60 ? "text-Chem-bright" : "text-red-500"}`}>
                    {pct == null ? "—" : `${pct}%`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {msg && <div className="rounded-2xl border border-Chem/40 bg-Chem/10 px-4 py-3 text-sm font-bold text-brand-800">{msg}</div>}

      <div className="rounded-3xl border border-dashed border-brand-900/20 bg-mint/50 p-4">
        <div className="mb-3 text-sm font-extrabold text-brand-900">إنشاء امتحان أسبوعي جديد</div>
        <div className="grid gap-3 sm:grid-cols-[1fr_160px_auto]">
          <Input placeholder="عنوان الامتحان" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
          <Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
          <GhostButton onClick={createExam} disabled={creating || !newTitle.trim()}>
            {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            إنشاء
          </GhostButton>
        </div>
      </div>
    </div>
  );
}
