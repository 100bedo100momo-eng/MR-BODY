import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getHossasiConfig, importAttendance, getStudents, recordHossasiSync } from "@/lib/store";
import { isDemoMode, getAdminClient } from "@/lib/supabase";
import type { AttendanceStatus } from "@/lib/types";
import { isStaff } from "@/lib/utils";

const normalize = (s: unknown): AttendanceStatus | null => {
  const v = String(s ?? "").trim().toLowerCase();
  if (["present", "حاضر", "حضور"].includes(v)) return "present";
  if (["absent", "غائب", "غياب"].includes(v)) return "absent";
  if (["late", "متأخر", "تأخر"].includes(v)) return "late";
  if (["excused", "غائب بعذر", "بعذر", "عذر"].includes(v)) return "excused";
  return null;
};

// نقطة ربط برنامج "حصصي": POST /api/hossasi/sync
// Header: x-hossasi-api-key: <HOSSASI_API_KEY أو المفتاح المحفوظ في إعدادات الإدارة>
// Body: { session_date, external_session_id, records: [{ external_student_id, status }] }
export async function POST(req: Request) {
  const session = await getSession();
  const staff = isStaff(session?.role);
  if (!staff) {
    const cfg = await getHossasiConfig();
    const expected = cfg.apiKey || process.env.HOSSASI_API_KEY;
    const provided = req.headers.get("x-hossasi-api-key");
    if (!expected || provided !== expected) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const body = await req.json().catch(() => ({}));
  const sessionDate = body.session_date ?? new Date().toISOString().slice(0, 10);
  const records = Array.isArray(body.records) ? body.records : [];

  const students = await getStudents();
  const idMap = new Map<string, string>(
    students.filter((s) => s.externalLmsId).map((s) => [String(s.externalLmsId), s.id])
  );
  // يقبل أيضاً الربط بمعرّف MR-BODY مباشرة
  const knownIds = new Set(students.map((s) => s.id));

  const clean: { studentId: string; date: string; status: AttendanceStatus; notes?: string }[] = [];
  for (const row of records) {
    const ext = String(row.external_student_id ?? row.student_id ?? "");
    const studentId = idMap.get(ext) ?? (knownIds.has(ext) ? ext : undefined);
    const status = normalize(row.status);
    if (studentId && status) clean.push({ studentId, date: sessionDate, status, notes: row.notes });
  }

  const upserted = await importAttendance(clean, "hossasi");
  await recordHossasiSync(upserted);

  if (!isDemoMode()) {
    await getAdminClient().from("hossasi_sync_logs").insert({
      source: "hossasi",
      rows_received: records.length,
      rows_upserted: upserted,
      status: "success",
      payload: { session_date: sessionDate, external_session_id: body.external_session_id ?? null },
    });
  }

  return NextResponse.json({ ok: true, rows_received: records.length, rows_upserted: upserted });
}
