// MR-BODY Edge Function: التذكيرات الأسبوعية الذكية
// يُجدول عبر pg_cron أو Vercel Cron كل أسبوع في اليوم المحدد للامتحان.
// ينشئ إعلانات داخل التطبيق، ويمكن ربطه بـ WhatsApp Cloud API لاحقاً.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

Deno.serve(async () => {
  try {
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const today = new Date();
    const weekday = today.getUTCDay();

    const { data: settings } = await admin.from("reminder_settings").select("*").limit(1).single();
    if (!settings || settings.exam_weekday !== weekday) {
      return new Response(JSON.stringify({ ok: true, skipped: "not exam day" }));
    }

    const { data: exams } = await admin
      .from("weekly_exams")
      .select("title, exam_date")
      .gte("exam_date", today.toISOString().slice(0, 10))
      .order("exam_date")
      .limit(1);

    const examTitle = exams?.[0]?.title ?? "الامتحان الأسبوعي";

    if (settings.teacher_reminder_enabled) {
      await admin.from("announcements").insert({
        title: "تذكير: يوم رفع درجات الامتحان الأسبوعي",
        body: `اليوم هو موعد "${examTitle}". لا تنسَ رفع درجات الطلاب وتقييمات الحصة على MR-BODY.`,
        is_urgent: true,
        target_role: "teacher",
      });
    }
    if (settings.student_reminder_enabled) {
      await admin.from("announcements").insert({
        title: "جهز نفسك للامتحان يا بطل!",
        body: `امتحان "${examTitle}" اليوم. راجع ملازمك وتابع تنبيهات مستر بودي.`,
        is_urgent: true,
        target_role: "student",
      });
    }
    if (settings.parent_reminder_enabled) {
      await admin.from("announcements").insert({
        title: "امتحان الأسبوع Today",
        body: `يُقام اليوم "${examTitle}". ستصدر الدرجات على بوابة ولي الأمر فور رفعها.`,
        is_urgent: false,
        target_role: "parent",
      });
    }

    return new Response(JSON.stringify({ ok: true, weekday, examTitle }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
