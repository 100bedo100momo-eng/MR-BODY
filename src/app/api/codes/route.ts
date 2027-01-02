import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { generateCode, deactivateCode, getAccessCodes } from "@/lib/store";
import type { Role } from "@/lib/types";
import { isAdmin, isStaff } from "@/lib/utils";

export async function GET() {
  const session = await getSession();
  if (!session || !isStaff(session?.role)) return NextResponse.json({ error: "للمدرس فقط" }, { status: 403 });
  const codes = await getAccessCodes();
  return NextResponse.json({ codes });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !isStaff(session?.role)) return NextResponse.json({ error: "للمدرس فقط" }, { status: 403 });

  const { role, studentId, permissions, action, id } = await req.json().catch(() => ({}));

  if (action === "deactivate" && id) {
    await deactivateCode(String(id));
    return NextResponse.json({ ok: true });
  }

  const validRoles: Role[] = isAdmin(session.role) ? ["admin", "student", "parent", "teacher"] : ["student", "parent", "teacher"];
  if (!validRoles.includes(role)) return NextResponse.json({ error: "نوع حساب غير صالح" }, { status: 400 });

  const entry = await generateCode(role, studentId ?? null, permissions ?? undefined);
  return NextResponse.json({ ok: true, code: entry });
}
