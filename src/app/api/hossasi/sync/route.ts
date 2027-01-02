import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { importAttendance, getStudents } from "@/lib/store";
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
// Header: x-hossasi-api-key: <HOSSASI_API_KEY>
// Body: { session_date, external_session_id, records: [{ external_student_id, status }] }
export async function POST(req: Request) {
  const apiKey = process.env.HOSSASI_API_KEY;
  const provided = req.headers.get("x-hossasi-api-key");

  // يقبل أيضاً طلباً من المدرس المسجل (للتجربة من الواجهة)
  const session = await getSession();
  const isTeacher = isStaff(session?.role);
  if (!isTeacher && (!apiKey || provided !== apiKey)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const sessionDate = body.session_date ?? new Date().toISOString().slice(0, 10);
  const records = Array.isArray(body.records) ? body.records : [];

  const students = await getStudents();
  const idMap = new Map<string, string>(
    students.filter((s) => s.externalLmsId).map((s) => [String(s.externalLmsId), s.id])
  );

  const clean: { studentId: string; date: string; status: AttendanceStatus; notes?: string }[] = [];
  for (const row of records) {
    const studentId = idMap.get(String(row.external_student_id ?? row.student_id ?? ""));
    const status = normalize(row.status);
    if (studentId && status) clean.push({ studentId, date: sessionDate, status, notes: row.notes });
  }

  const upserted = await importAttendance(clean, "hossasi");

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
