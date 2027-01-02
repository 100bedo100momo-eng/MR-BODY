import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isStaff } from "@/lib/utils";
import { reviewHomework } from "@/lib/store";

// مراجعة الواجب: تُحذف الصورة نهائياً من التخزين ويبقى السجل فقط (Zero-Bloat)
export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !isStaff(session?.role)) {
    return NextResponse.json({ error: "هذه العملية للمدرس فقط" }, { status: 403 });
  }
  const { homeworkId, score, feedback } = await req.json().catch(() => ({}));
  if (!homeworkId) return NextResponse.json({ error: "homeworkId مطلوب" }, { status: 400 });

  await reviewHomework(String(homeworkId), score != null ? Number(score) : null, feedback ? String(feedback) : null);
  return NextResponse.json({ ok: true, deleted_image: true });
}
