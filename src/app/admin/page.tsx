import { redirect } from "next/navigation";
import Link from "next/link";
import { KeyRound, FileCheck2, LayoutDashboard, Users, ClipboardCheck } from "lucide-react";
import { getSession } from "@/lib/session";
import { getAccessCodes, getStudents, getHomework } from "@/lib/store";
import { ADMIN_CODE } from "@/lib/utils";
import { DashboardHeader } from "@/components/DashboardHeader";
import { CodesManager } from "@/components/CodesManager";
import { Card, SectionTitle, StatCard } from "@/components/ui";

export const dynamic = "force-dynamic";

// لوحة الإدارة السرية — إنشاء الحسابات والأكواد + روابط كل الأقسام
export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin" || session.demo) redirect("/login");

  const [codes, students, homework] = await Promise.all([getAccessCodes(), getStudents(), getHomework()]);
  const pending = homework.filter((h) => h.status === "submitted" || h.status === "late").length;

  // لا نمرّر الكود السري الرئيسي إلى المتصفح إطلاقاً
  const safeCodes = codes.map((c) =>
    c.code === ADMIN_CODE ? { ...c, code: undefined, hint: "••••" } : c
  );

  return (
    <div className="min-h-screen">
      <DashboardHeader name={session.name} role={session.role} demo={session.demo} />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <div className="rounded-4xl bg-gradient-to-l from-brand-900 to-brand-700 p-6 text-white shadow-soft">
          <h1 className="text-2xl font-black md:text-3xl">لوحة الإدارة — إنشاء الحسابات</h1>
          <p className="mt-1 text-sm text-Chem-soft/90">
            هنا فقط تُدار الحسابات والأكواد: مدرس، طالب، ولي أمر، ومدير. لا تشارك كود الإدارة السري.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/teacher" className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold transition hover:bg-white/25">
              <LayoutDashboard className="h-4 w-4" /> لوحة التحكم الكاملة
            </Link>
            <Link href="/teacher/homework" className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold transition hover:bg-white/25">
              <FileCheck2 className="h-4 w-4" /> تصحيح الواجبات {pending > 0 && `(${pending})`}
            </Link>
            <Link href="/student" className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold transition hover:bg-white/25">
              <Users className="h-4 w-4" /> لوحة الطالب
            </Link>
            <Link href="/parent" className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold transition hover:bg-white/25">
              <ClipboardCheck className="h-4 w-4" /> بوابة ولي الأمر
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard icon={<Users className="h-6 w-6" />} label="الطلاب المسجّلون" value={students.length} />
          <StatCard icon={<KeyRound className="h-6 w-6" />} label="أكواد نشطة" value={codes.filter((c) => c.isActive).length} />
          <StatCard icon={<FileCheck2 className="h-6 w-6" />} label="واجبات بانتظار التصحيح" value={pending} tone={pending ? "red" : "green"} />
        </div>

        <Card>
          <SectionTitle><KeyRound className="h-5 w-5 text-brand-700" /> إنشاء الحسابات والأكواد (للإدارة فقط)</SectionTitle>
          <CodesManager codes={safeCodes} students={students} isAdmin />
        </Card>
      </main>
    </div>
  );
}
