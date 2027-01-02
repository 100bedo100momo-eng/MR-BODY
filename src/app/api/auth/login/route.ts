import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { loginByCode } from "@/lib/store";
import { SESSION_COOKIE, serializeSession, sessionCookieOptions } from "@/lib/session";
import { isDemoMode } from "@/lib/supabase";
import { isDemoAccessCode } from "@/lib/utils";

export async function POST(req: Request) {
  const { code } = await req.json().catch(() => ({}));
  if (!code || String(code).trim().length < 6) {
    return NextResponse.json({ error: "من فضلك أدخل كود دخول صحيح" }, { status: 400 });
  }

  const result = await loginByCode(String(code));
  if (!result) {
    return NextResponse.json({ error: "الكود غير صحيح أو تم إيقافه — تواصل مع مستر بودي" }, { status: 401 });
  }

  const { user, accessToken } = result;
  const demoSession = isDemoAccessCode(String(code));
  const redirect = user.role === "admin" || user.role === "teacher" ? "/teacher" : user.role === "student" ? "/student" : "/parent";

  const store = await cookies();
  store.set(
    SESSION_COOKIE,
    serializeSession({
      userId: user.id,
      role: user.role,
      name: user.name,
      gradeLevel: user.gradeLevel,
      accessToken,
      demo: demoSession,
    }),
    sessionCookieOptions()
  );

  return NextResponse.json({ ok: true, role: user.role, redirect, demo: demoSession, storage: isDemoMode() ? "local" : "supabase" });
}
