import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { addExternalLink, deleteExternalLink, getExternalLinks } from "@/lib/store";
import { isStaff } from "@/lib/utils";

// روابط الامتحانات واللايفات — للعرض على كل المستخدمين، والإضافة/الحذف للمدرس والإدارة
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const links = await getExternalLinks(isStaff(session.role) ? undefined : session.gradeLevel);
  return NextResponse.json({ links });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!isStaff(session?.role)) return NextResponse.json({ error: "للمدرس والإدارة فقط" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  if (!body?.title || !body?.url) {
    return NextResponse.json({ error: "العنوان والرابط مطلوبان" }, { status: 400 });
  }
  try {
    const link = await addExternalLink({
      title: String(body.title),
      type: body.type === "live" ? "live" : "exam",
      url: String(body.url),
      gradeLevel: body.gradeLevel ? String(body.gradeLevel) : "",
      scheduledAt: body.scheduledAt ? String(body.scheduledAt) : "",
    });
    return NextResponse.json({ ok: true, link });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "تعذر الحفظ" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!isStaff(session?.role)) return NextResponse.json({ error: "للمدرس والإدارة فقط" }, { status: 403 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id مطلوب" }, { status: 400 });
  await deleteExternalLink(id);
  return NextResponse.json({ ok: true });
}
