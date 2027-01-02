import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, FileCheck2, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { getSession } from "@/lib/session";
import { getStudents, getHomework } from "@/lib/store";
import { DashboardHeader } from "@/components/DashboardHeader";
import { HomeworkReviewQueue } from "@/components/HomeworkReviewQueue";
import { Card, SectionTitle, StatCard } from "@/components/ui";

export const dynamic = "force-dynamic";

// قسم مستقل لتصحيح الواجبات — عرض الصورة، إدخال الدرجة والملاحظة، ثم حذف الصورة نهائياً
export default async function HomeworkCorrectionPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "teacher" && session.role !== "admin") redirect("/login");

  const [students, homework] = await Promise.all([getStudents(), getHomework()]);
  const studentNames = Object.fromEntries(students.map((s) => [s.id, s.name]));
  const queue = homework.filter((h) => h.status === "submitted" || h.status === "late");
  const reviewed = homework.filter((h) => h.status === "reviewed");
  const late = homework.filter((h) => h.status === "late");

  return (
    <div className="min-h-screen">
      <DashboardHeader name={session.name} role={session.role} demo={session.demo} />

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-brand-950 md:text-3xl">تصحيح الواجبات</h1>
            <p className="mt-1 text-sm text-charcoal/55">راجع صور الواجبات، سجّل الدرجة والملاحظة، ثم احذف الصورة نهائياً (Zero-Bloat)</p>
          </div>
          <Link href={session.role === "admin" ? "/admin" : "/teacher"} className="inline-flex items-center gap-2 rounded-2xl border border-brand-900/10 bg-white px-4 py-2.5 text-sm font-bold text-brand-900 shadow-card transition hover:bg-mint">
            <ArrowRight className="h-4 w-4" /> رجوع للوحة
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard icon={<Clock className="h-6 w-6" />} label="بانتظار التصحيح" value={queue.length} tone={queue.length ? "red" : "green"} />
          <StatCard icon={<AlertCircle className="h-6 w-6" />} label="منها متأخرة" value={late.length} tone="gold" />
          <StatCard icon={<CheckCircle2 className="h-6 w-6" />} label="تم تصحيحها" value={reviewed.length} />
        </div>

        <Card>
          <SectionTitle><FileCheck2 className="h-5 w-5 text-brand-700" /> طابور التصحيح ({queue.length})</SectionTitle>
          <HomeworkReviewQueue homework={homework} studentNames={studentNames} />
        </Card>
      </main>
    </div>
  );
}
