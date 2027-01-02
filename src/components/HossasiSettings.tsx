"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, KeyRound, Copy, Check, Loader2, PlugZap } from "lucide-react";
import { Input, PrimaryButton } from "./ui";

type Status = { enabled: boolean; configured: boolean; lastSyncAt: string | null; lastImported: number; webhookUrl: string };

export function HossasiSettings({
  status,
  canConfigure,
  students = [],
}: {
  status: Status;
  canConfigure: boolean;
  students?: { id: string; name: string; externalLmsId?: string }[];
}) {
  const router = useRouter();
  const [apiKey, setApiKey] = useState("");
  const [enabled, setEnabled] = useState(status.enabled);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [externalIds, setExternalIds] = useState<Record<string, string>>(
    Object.fromEntries(students.map((s) => [s.id, s.externalLmsId ?? ""]))
  );
  const sampleExternalId = students.find((s) => s.externalLmsId)?.externalLmsId ?? "";
  const [payload, setPayload] = useState(
    JSON.stringify(
      {
        session_date: new Date().toISOString().slice(0, 10),
        external_session_id: "HOSSASI-SESSION-001",
        records: [{ external_student_id: sampleExternalId, status: "حاضر" }],
      },
      null,
      2
    )
  );

  async function saveMapping(studentId: string) {
    await fetch("/api/students/mapping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, externalLmsId: externalIds[studentId] ?? "" }),
    });
    setMsg("تم حفظ ربط الطالب بحصصي");
    router.refresh();
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/hossasi/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: apiKey.trim() || undefined, enabled }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "فشل الحفظ");
      setApiKey("");
      setMsg("تم حفظ إعدادات الربط بنجاح");
      router.refresh();
    } catch (err: any) {
      setMsg(err?.message ?? "فشل الحفظ");
    } finally {
      setBusy(false);
    }
  }

  async function testSync() {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/hossasi/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "فشلت المزامنة");
      setMsg(`تمت المزامنة: استُقبل ${json.rows_received} وسجّل ${json.rows_upserted} سجل حضور`);
      router.refresh();
    } catch (err: any) {
      setMsg(err?.message ?? "فشلت المزامنة");
    } finally {
      setBusy(false);
    }
  }

  function copyUrl() {
    navigator.clipboard?.writeText(`${window.location.origin}${status.webhookUrl}`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-brand-900/10 bg-mint/60 p-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-extrabold text-brand-900">
          <PlugZap className="h-4 w-4" /> رابط الـ Webhook الخاص بحصصي
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <code dir="ltr" className="flex-1 rounded-xl bg-white px-3 py-2 font-mono text-xs text-brand-900">
            {status.webhookUrl}
          </code>
          <button type="button" onClick={copyUrl} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-900 px-3 py-2 text-xs font-bold text-white">
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} نسخ الرابط الكامل
          </button>
        </div>
        <p className="mt-2 text-xs text-charcoal/55">
          أضف هذا الرابط في إعدادات حصصي مع Header: <code dir="ltr" className="font-mono">x-hossasi-api-key</code>
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
          <span className={`rounded-full px-3 py-1 ${status.configured ? "bg-Chem/15 text-brand-800" : "bg-amber-100 text-amber-800"}`}>
            {status.configured ? "المفتاح مُعدّ" : "المفتاح غير مُعدّ"}
          </span>
          <span className={`rounded-full px-3 py-1 ${status.enabled ? "bg-Chem/15 text-brand-800" : "bg-slate-100 text-slate-600"}`}>
            {status.enabled ? "الربط مفعّل" : "الربط متوقف"}
          </span>
          {status.lastSyncAt && (
            <span className="rounded-full bg-white px-3 py-1 text-charcoal/60">
              آخر مزامنة: {status.lastSyncAt.replace("T", " ").slice(0, 16)} · {status.lastImported} سجل
            </span>
          )}
        </div>
      </div>

      {canConfigure && (
        <form onSubmit={save} className="space-y-3 rounded-3xl border border-brand-900/10 bg-white p-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-brand-900">
            <KeyRound className="h-4 w-4" /> مفتاح ربط حصصي (للإدارة فقط)
          </div>
          <Input
            label="API Key (اتركه فارغاً للإبقاء على الحالي)"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="HOSSASI_API_KEY"
            dir="ltr"
          />
          <label className="flex items-center gap-2 text-sm font-bold text-brand-900">
            <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="h-4 w-4 accent-brand-900" />
            تفعيل استقبال الحضور من حصصي
          </label>
          <PrimaryButton type="submit" disabled={busy}>
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <KeyRound className="h-5 w-5" />}
            حفظ الإعدادات
          </PrimaryButton>
        </form>
      )}

      <div className="space-y-3 rounded-3xl border border-brand-900/10 bg-white p-4">
        <div className="text-sm font-extrabold text-brand-900">مطابقة الطلاب مع حصصي</div>
        <p className="text-xs text-charcoal/55">اكتب معرّف كل طالب في حصصي ليُطابق تلقائياً عند استيراد الحضور.</p>
        {students.length === 0 ? (
          <p className="text-sm text-charcoal/50">لا يوجد طلاب بعد — أضف طلاباً من لوحة إنشاء الحسابات أولاً.</p>
        ) : (
          <div className="space-y-2">
            {students.map((st) => (
              <div key={st.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-mint/50 px-3 py-2">
                <span className="min-w-[120px] flex-1 text-sm font-bold text-brand-950">{st.name}</span>
                <input
                  dir="ltr"
                  value={externalIds[st.id] ?? ""}
                  onChange={(e) => setExternalIds((m) => ({ ...m, [st.id]: e.target.value }))}
                  placeholder="external_student_id"
                  className="w-44 rounded-xl border border-brand-900/15 bg-white px-3 py-1.5 font-mono text-xs outline-none focus:border-Chem-bright"
                />
                <button type="button" onClick={() => saveMapping(st.id)} className="rounded-xl bg-brand-900 px-3 py-1.5 text-xs font-bold text-white">
                  حفظ
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-3xl border border-brand-900/10 bg-white p-4">
        <div className="text-sm font-extrabold text-brand-900">تجربة استيراد حضور يدوياً (اختبار الربط)</div>
        <p className="text-xs text-charcoal/55">
          الصق JSON بنفس صيغة حصصي، أو اربط الطلاب بـ <code dir="ltr" className="font-mono">externalLmsId</code> ثم استورد.
        </p>
        <textarea
          dir="ltr"
          value={payload}
          onChange={(e) => setPayload(e.target.value)}
          rows={8}
          className="w-full rounded-2xl border border-brand-900/15 bg-mint/30 p-3 font-mono text-xs text-brand-950 outline-none focus:border-Chem-bright"
        />
        <PrimaryButton type="button" onClick={testSync} disabled={busy}>
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <RefreshCw className="h-5 w-5" />}
          تجربة المزامنة
        </PrimaryButton>
      </div>

      {msg && <div className="rounded-2xl bg-Chem/10 px-4 py-3 text-sm font-bold text-brand-800">{msg}</div>}
    </div>
  );
}
