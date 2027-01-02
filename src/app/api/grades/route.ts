import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isStaff } from "@/lib/utils";
import { addGrade, createExam } from "@/lib/store";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !isStaff(session?.role)) return NextResponse.json({ error: "للمدرس فقط" }, { status: 403 });

  const body = await req.json().catch(() => ({}));

  if (body.action === "createExam") {
    if (!body.title || !body.date) return NextResponse.json({ error: "عنوان وتاريخ الامتحان مطلوبان" }, { status: 400 });
    const exam = await createExam(String(body.title), String(body.date), String(body.gradeLevel ?? "الثالث الإعدادي"), body.weekNumber ? Number(body.weekNumber) : undefined);
    return NextResponse.json({ ok: true, exam });
  }

  if (body.action === "saveGrades" && Array.isArray(body.grades)) {
    let saved = 0;
    for (const g of body.grades) {
      if (!g?.examId || !g?.studentId || g.score == null) continue;
      await addGrade(String(g.examId), String(g.studentId), Number(g.score), Number(g.maxScore ?? 100));
      saved++;
    }
    return NextResponse.json({ ok: true, saved });
  }

  return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
}
