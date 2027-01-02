import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isStaff } from "@/lib/utils";
import { createAnnouncement } from "@/lib/store";
import type { Role } from "@/lib/types";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !isStaff(session?.role)) return NextResponse.json({ error: "للمدرس فقط" }, { status: 403 });

  const { title, body, urgent, targetRole } = await req.json().catch(() => ({}));
  if (!title || !body) return NextResponse.json({ error: "العنوان والنص مطلوبان" }, { status: 400 });

  const ann = await createAnnouncement(String(title), String(body), Boolean(urgent), (targetRole as Role) ?? null);
  return NextResponse.json({ ok: true, announcement: ann });
}
