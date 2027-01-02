import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isStaff } from "@/lib/utils";
import { importAttendance } from "@/lib/store";
import type { AttendanceStatus } from "@/lib/types";

// استيراد الحضور من CSV/Excel (مُحلّل في المتصفح) أو من برنامج حصصي
export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !isStaff(session?.role)) {
    return NextResponse.json({ error: "هذه العملية للمدرس فقط" }, { status: 403 });
  }
  const { records, source } = await req.json().catch(() => ({}));
  if (!Array.isArray(records) || records.length === 0) {
    return NextResponse.json({ error: "لا توجد سجلات للاستيراد" }, { status: 400 });
  }

  const valid: AttendanceStatus[] = ["present", "absent", "late", "excused"];
  const clean = records
    .filter((r: any) => r?.studentId && r?.date && valid.includes(r.status))
    .map((r: any) => ({ studentId: String(r.studentId), date: String(r.date), status: r.status as AttendanceStatus, notes: r.notes ? String(r.notes) : undefined }));

  const count = await importAttendance(clean, source === "hossasi" ? "hossasi" : "csv");
  return NextResponse.json({ ok: true, imported: count });
}
