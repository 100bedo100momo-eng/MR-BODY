"use client";

import { MessageCircle } from "lucide-react";
import type { StudentSummary } from "@/lib/types";

// بطاقة ملخص فورية تُرسل على واتساب ولي الأمر بضغطة زر
export function WhatsAppSummary({ summary, whatsapp }: { summary: StudentSummary; whatsapp?: string }) {
  const text = [
    `تقرير MR-BODY — ${summary.studentName}`,
    `نسبة الحضور: ${summary.attendanceRate}% (${summary.presentCount} من ${summary.sessionsCount} حصة)`,
    `متوسط درجات الامتحانات: ${summary.averageGrade}%`,
    `واجبات تمت مراجعتها: ${summary.reviewedHomework}`,
    `واجبات لم تُسلّم بعد: ${summary.pendingHomework}`,
    `نقاط الطالب: ${summary.points}`,
    `متوسط التقييم السلوكي: ${summary.behaviorAvg} / 5`,
  ].join("\n");

  const number = (whatsapp ?? "").replace(/[^\d]/g, "");
  const href = `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-2xl bg-[#25D366] px-5 py-3 font-extrabold text-white shadow-soft transition hover:brightness-105 active:scale-[0.98]"
    >
      <MessageCircle className="h-5 w-5" />
      إرسال الملخص على واتساب
    </a>
  );
}
