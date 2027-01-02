import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isStaff } from "@/lib/utils";
import { updateReminderSettings } from "@/lib/store";
import type { ReminderSettings } from "@/lib/types";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !isStaff(session?.role)) return NextResponse.json({ error: "للمدرس فقط" }, { status: 403 });

  const settings = (await req.json().catch(() => null)) as ReminderSettings | null;
  if (!settings || typeof settings.examWeekday !== "number") {
    return NextResponse.json({ error: "إعدادات غير صالحة" }, { status: 400 });
  }
  await updateReminderSettings(settings);
  return NextResponse.json({ ok: true });
}
