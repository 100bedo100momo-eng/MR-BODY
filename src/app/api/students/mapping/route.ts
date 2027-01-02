import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { setStudentExternalId } from "@/lib/store";
import { isStaff } from "@/lib/utils";

// ربط الطالب بمعرّفه في برنامج حصصي (externalLmsId)
export async function POST(req: Request) {
  const session = await getSession();
  if (!isStaff(session?.role)) return NextResponse.json({ error: "للمدرس والإدارة فقط" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  if (!body?.studentId) return NextResponse.json({ error: "studentId مطلوب" }, { status: 400 });
  await setStudentExternalId(String(body.studentId), String(body.externalLmsId ?? ""));
  return NextResponse.json({ ok: true });
}
