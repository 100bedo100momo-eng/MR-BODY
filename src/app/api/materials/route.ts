import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isStaff } from "@/lib/utils";
import { addMaterial } from "@/lib/store";
import { isDemoMode, getSupabase } from "@/lib/supabase";
import type { MaterialCategory } from "@/lib/types";

// رفع ملزمة/بوستر PDF (للمدرس)
export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !isStaff(session?.role)) return NextResponse.json({ error: "للمدرس فقط" }, { status: 403 });

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });

  const title = String(form.get("title") ?? "").trim();
  const gradeLevel = String(form.get("gradeLevel") ?? "الثالث الإعدادي");
  const category = (String(form.get("category") ?? "booklet") as MaterialCategory) || "booklet";
  const weekNumber = Number(form.get("weekNumber") ?? 0) || undefined;
  const file = form.get("file") as File | null;

  if (!title) return NextResponse.json({ error: "عنوان الملزمة مطلوب" }, { status: 400 });
  if (!file || file.type !== "application/pdf") return NextResponse.json({ error: "الملف يجب أن يكون PDF" }, { status: 400 });

  let filePath: string;
  if (isDemoMode()) {
    // وضع العرض: نسخ الملف إلى public/uploads
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const dir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(dir, { recursive: true });
    const safe = `${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`;
    await fs.writeFile(path.join(dir, safe), Buffer.from(await file.arrayBuffer()));
    filePath = `/uploads/${safe}`;
  } else {
    const sb = getSupabase(session.accessToken);
    const path = `${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`;
    const { error } = await sb.storage.from("materials-pdfs").upload(path, file, { contentType: "application/pdf" });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    filePath = path;
  }

  const material = await addMaterial({ title, gradeLevel, category, filePath, fileSize: file.size, weekNumber });
  return NextResponse.json({ ok: true, material });
}
