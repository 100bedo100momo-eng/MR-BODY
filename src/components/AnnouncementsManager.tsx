"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Megaphone, Loader2, Send } from "lucide-react";
import type { Announcement, Role } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { PrimaryButton, Input, Select } from "./ui";

// إدارة شريط الإعلانات العاجلة
export function AnnouncementsManager({ announcements }: { announcements: Announcement[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [targetRole, setTargetRole] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function publish() {
    if (!title.trim() || !body.trim()) return;
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, urgent, targetRole: targetRole || null }),
      });
      if (!res.ok) throw new Error("فشل النشر");
      setMsg("تم نشر الإعلان — يظهر الآن للجميع في لوحاتهم");
      setTitle("");
      setBody("");
      setUrgent(false);
      router.refresh();
    } catch {
      setMsg("تعذر النشر");
    } finally {
      setBusy(false);
    }
  }

  const roleLabel = (r?: Role | null) => (r === "teacher" ? "المدرس" : r === "student" ? "الطلاب" : r === "parent" ? "أولياء الأمور" : "الجميع");

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-brand-900/10 bg-mint/60 p-4">
        <div className="mb-3 text-sm font-extrabold text-brand-900">إعلان جديد</div>
        <div className="grid gap-3">
          <Input label="العنوان" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثال: تأجيل حصة الخميس" />
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-brand-900">النص</span>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={3}
              placeholder="اكتب تفاصيل الإعلان..."
              className="w-full rounded-2xl border border-brand-900/15 bg-white px-4 py-3 text-brand-950 outline-none transition focus:border-Chem-bright focus:ring-2 focus:ring-Chem/30"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <Select label="الجمهور المستهدف" value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
              <option value="">الجميع</option>
              <option value="student">الطلاب فقط</option>
              <option value="parent">أولياء الأمور فقط</option>
              <option value="teacher">المدرس فقط</option>
            </Select>
            <label className="flex items-end gap-2 pb-1">
              <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} className="h-5 w-5 accent-[#1F5134]" />
              <span className="text-sm font-bold text-brand-900">إعلان عاجل (ذهبي)</span>
            </label>
          </div>
          <PrimaryButton onClick={publish} disabled={busy || !title.trim() || !body.trim()}>
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            نشر الإعلان
          </PrimaryButton>
          {msg && <div className="rounded-2xl border border-Chem/40 bg-Chem/10 px-4 py-2.5 text-sm font-bold text-brand-800">{msg}</div>}
        </div>
      </div>

      <ul className="space-y-3">
        {announcements.map((a) => (
          <li key={a.id} className={`rounded-2xl border p-4 ${a.urgent ? "border-gold/50 bg-gold/10" : "border-brand-900/8 bg-mint/50"}`}>
            <div className="flex items-start gap-2">
              <Megaphone className={`mt-0.5 h-4 w-4 shrink-0 ${a.urgent ? "text-gold" : "text-brand-700"}`} />
              <div className="min-w-0">
                <div className="font-bold text-brand-950">{a.title}</div>
                <div className="text-sm leading-6 text-charcoal/70">{a.body}</div>
                <div className="mt-1 text-xs text-charcoal/45">
                  {roleLabel(a.targetRole)} · {formatDate(a.createdAt)}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
