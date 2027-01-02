import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { submitHomework } from "@/lib/store";
import { isDemoMode, getSupabase } from "@/lib/supabase";
import { blobToDataUrl } from "@/lib/image";
import { isStaff, todayISO } from "@/lib/utils";

// رفع صورة واجب: الضغط إلى WebP يتم في المتصفح، وهنا نرفعها للتخزين
export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "student" && !isStaff(session.role)) {
    return NextResponse.json({ error: "هذه العملية للطلاب فقط" }, { status: 403 });
  }

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });

  const title = String(form.get("title") ?? "واجب").trim() || "واجب";
  const dueDate = String(form.get("dueDate") ?? todayISO());
  const file = form.get("file") as File | null;
  const originalBytes = Number(form.get("originalBytes") ?? file?.size ?? 0) || null;

  let imagePath: string | null = null;
  let imageBytes: number | null = null;

  if (file && file.size > 0) {
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "الملف يجب أن يكون صورة" }, { status: 400 });
    }
    if (isDemoMode()) {
      // وضع العرض: حفظ كـ data-URL داخل قاعدة البيانات المحلية
      imagePath = await blobToDataUrl(file);
      imageBytes = file.size;
    } else {
      // Supabase Storage — مجلد الطالب فقط
      const sb = getSupabase(session.accessToken);
      const path = `${session.userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
      const { error } = await sb.storage.from("homework-images").upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      imagePath = path;
      imageBytes = file.size;
    }
  }

  const hw = await submitHomework({
    studentId: session.userId,
    title,
    dueDate,
    imagePath,
    imageBytes,
    originalBytes,
  });

  return NextResponse.json({ ok: true, homework: hw });
}
