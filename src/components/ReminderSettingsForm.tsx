"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BellRing, Loader2, Save } from "lucide-react";
import type { ReminderSettings } from "@/lib/types";
import { WEEKDAYS_AR } from "@/lib/utils";
import { PrimaryButton, Input, Select } from "./ui";

// إعدادات التذكير الأسبوعي: يوم الامتحان الثابت + تفعيل التنبيهات
export function ReminderSettingsForm({ settings }: { settings: ReminderSettings }) {
  const router = useRouter();
  const [form, setForm] = useState<ReminderSettings>(settings);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("فشل الحفظ");
      setMsg(`تم الحفظ — التذكير الأسبوعي كل يوم ${WEEKDAYS_AR[form.examWeekday]} الساعة ${form.examTime}`);
      router.refresh();
    } catch {
      setMsg("تعذر الحفظ");
    } finally {
      setBusy(false);
    }
  }

  const toggle = (key: keyof ReminderSettings) => (
    <label key={key} className="flex items-center gap-2 rounded-2xl border border-brand-900/10 bg-white px-4 py-3">
      <input
        type="checkbox"
        checked={Boolean(form[key])}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.checked }))}
        className="h-5 w-5 accent-[#1F5134]"
      />
      <span className="text-sm font-bold text-brand-900">
        {key === "teacherEnabled" ? "تذكير المدرس" : key === "studentEnabled" ? "تذكير الطلاب" : "تذكير أولياء الأمور"}
      </span>
    </label>
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Select label="اليوم الأسبوعي الثابت للامتحان" value={form.examWeekday} onChange={(e) => setForm((f) => ({ ...f, examWeekday: Number(e.target.value) }))}>
          {WEEKDAYS_AR.map((d, i) => (
            <option key={d} value={i}>{d}</option>
          ))}
        </Select>
        <Input label="وقت الامتحان" type="time" value={form.examTime} onChange={(e) => setForm((f) => ({ ...f, examTime: e.target.value }))} />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {toggle("teacherEnabled")}
        {toggle("studentEnabled")}
        {toggle("parentEnabled")}
      </div>

      <PrimaryButton onClick={save} disabled={busy} className="w-full">
        {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
        حفظ إعدادات التذكير
      </PrimaryButton>
      {msg && (
        <div className="flex items-center gap-2 rounded-2xl border border-Chem/40 bg-Chem/10 px-4 py-3 text-sm font-bold text-brand-800">
          <BellRing className="h-5 w-5 shrink-0" /> {msg}
        </div>
      )}
      <p className="text-center text-xs text-charcoal/45">
        يُرسل التذكير تلقائياً عبر Cron أسبوعي (Vercel Cron / pg_cron) في اليوم المحدد
      </p>
    </div>
  );
}
