import { NextResponse } from "next/server";
import { getReminderSettings, getExams, createAnnouncement } from "@/lib/store";
import { todayISO } from "@/lib/utils";

// تذكير أسبوعي ذكي — يُستدعى من Vercel Cron أو pg_cron في يوم الامتحان المحدد
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const settings = await getReminderSettings();
  const weekday = new Date().getDay();
  if (weekday !== settings.examWeekday) {
    return NextResponse.json({ ok: true, skipped: "not exam day", weekday });
  }

  const exams = await getExams();
  const upcoming = exams.find((e) => e.date >= todayISO());
  const examTitle = upcoming?.title ?? "الامتحان الأسبوعي";

  if (settings.teacherEnabled) {
    await createAnnouncement(
      "تذكير: يوم رفع درجات الامتحان الأسبوعي",
      `اليوم هو موعد "${examTitle}". لا تنسَ رفع درجات الطلاب وتقييمات الحصة على MR-BODY.`,
      true,
      "teacher"
    );
  }
  if (settings.studentEnabled) {
    await createAnnouncement(
      "جهز نفسك للامتحان يا بطل!",
      `امتحان "${examTitle}" اليوم. راجع ملازمك وتابع تنبيهات مستر بودي.`,
      true,
      "student"
    );
  }
  if (settings.parentEnabled) {
    await createAnnouncement(
      "امتحان الأسبوع اليوم",
      `يُقام اليوم "${examTitle}". ستصدر الدرجات على بوابة ولي الأمر فور رفعها.`,
      false,
      "parent"
    );
  }

  return NextResponse.json({ ok: true, weekday, examTitle });
}
