// MR-BODY Edge Function: نقطة ربط برنامج "حصصي" لمزامنة الحضور والغياب تلقائياً
// POST /functions/v1/hossasi-sync
// Header: x-hossasi-api-key: <HOSSASI_API_KEY>
// Body: { "session_date": "2026-12-31", "external_session_id": "h-102",
//         "records": [{ "external_student_id": "1042", "status": "present" }, ...] }
// الحالات المقبولة: present | absent | late | excused

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const API_KEY = Deno.env.get("HOSSASI_API_KEY");

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-hossasi-api-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const normalize = (s: string) => {
  const v = String(s ?? "").trim().toLowerCase();
  if (["present", "حاضر", "حضور"].includes(v)) return "present";
  if (["absent", "غائب", "غياب"].includes(v)) return "absent";
  if (["late", "متأخر", "تأخر"].includes(v)) return "late";
  if (["excused", "غائب بعذر", "بعذر", "عذر"].includes(v)) return "excused";
  return null;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: cors });
  }
  if (!API_KEY || req.headers.get("x-hossasi-api-key") !== API_KEY) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: cors });
  }

  try {
    const body = await req.json();
    const sessionDate = body.session_date ?? new Date().toISOString().slice(0, 10);
    const records = Array.isArray(body.records) ? body.records : [];
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: students } = await admin.from("students").select("id, external_lms_id");
    const idMap = new Map<string, string>(
      (students ?? []).filter((s) => s.external_lms_id).map((s) => [String(s.external_lms_id), s.id])
    );

    let upserted = 0;
    for (const row of records) {
      const studentId = idMap.get(String(row.external_student_id ?? row.student_id));
      const status = normalize(row.status);
      if (!studentId || !status) continue;
      const { error } = await admin.from("attendance").upsert(
        {
          student_id: studentId,
          session_date: sessionDate,
          status,
          source: "hossasi",
          external_session_id: body.external_session_id ?? null,
          notes: row.notes ?? null,
        },
        { onConflict: "student_id,session_date" }
      );
      if (!error) upserted++;
    }

    await admin.from("hossasi_sync_logs").insert({
      source: "hossasi",
      rows_received: records.length,
      rows_upserted: upserted,
      status: "success",
      payload: { session_date: sessionDate, external_session_id: body.external_session_id ?? null },
    });

    return new Response(JSON.stringify({ ok: true, rows_received: records.length, rows_upserted: upserted }), {
      headers: { ...cors, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: cors });
  }
});
