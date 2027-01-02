import Link from "next/link";
import { ClipboardCheck, GraduationCap, Users, FileText, BellRing, Trophy, ShieldCheck, Zap } from "lucide-react";
import { Mascot, BrandMark } from "@/components/Mascot";
import { Card } from "@/components/ui";

const FEATURES = [
  {
    icon: <ClipboardCheck className="h-6 w-6" />,
    title: "متابعة الحضور والغياب",
    desc: "جدول حضور لكل حصة مع استيراد فوري من برنامج حصصي عبر Excel/CSV أو API.",
  },
  {
    icon: <GraduationCap className="h-6 w-6" />,
    title: "الامتحانات الأسبوعية",
    desc: "درجات أسبوعية مع رسم بياني لتطور المستوى وتذكير ذكي في يوم الامتحان.",
  },
  {
    icon: <FileText className="h-6 w-6" />,
    title: "واجبات ذكية Zero-Bloat",
    desc: "رفع صور الواجب تُضغط تلقائياً إلى WebP وتُحذف نهائياً بعد المراجعة لتوفير المساحة.",
  },
  {
    icon: <Users className="h-6 w-6" />,
    title: "بوابة أولياء الأمور",
    desc: "ولي الأمر يرى الحضور والدرجات والتقييمات بصلاحيات يتحكم فيها المدرس.",
  },
  {
    icon: <BellRing className="h-6 w-6" />,
    title: "تذكيرات وإعلانات عاجلة",
    desc: "شريط إعلانات فوري وتنبيهات أسبوعية للمدرس والطلاب وأولياء الأمور.",
  },
  {
    icon: <Trophy className="h-6 w-6" />,
    title: "نقاط ولوحة شرف",
    desc: "نظام نقاط تحفيزي على الحضور والواجب والالتزام مع لوحة شرف أسبوعية.",
  },
];

export default function HomePage() {
  return (
    <main className="bg-grid-mint relative min-h-screen overflow-hidden">
      <div className="bubble left-[8%] top-[12%] h-24 w-24" />
      <div className="bubble right-[6%] top-[30%] h-16 w-16" />
      <div className="bubble bottom-[10%] left-[20%] h-20 w-20" />

      {/* الهيدر */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-6">
        <div className="flex items-center gap-3">
          <img src="/icon-192.png" alt="MR-BODY" className="h-11 w-11 rounded-2xl shadow-soft" />
          <BrandMark size="lg" />
        </div>
        <Link
          href="/login"
          className="rounded-2xl bg-brand-800 px-5 py-2.5 font-bold text-white shadow-soft transition hover:bg-brand-700"
        >
          تسجيل الدخول
        </Link>
      </header>

      {/* البطل */}
      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-5 pb-16 pt-6 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-Chem/50 bg-white px-4 py-1.5 text-sm font-bold text-brand-800">
            <ShieldCheck className="h-4 w-4 text-Chem-bright" />
            منصة متابعة ذكية للمدرس والطالب وولي الأمر
          </span>
          <h1 className="mt-5 text-4xl font-black leading-[1.25] text-brand-950 md:text-5xl">
            تابع طلابك <span className="text-brand-700">أول بأول</span>
            <br />
            وخلّي ولي الأمر <span className="text-gold">مطّمن دايماً</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-8 text-charcoal/70">
            MR-BODY تجمع الحضور والدرجات والواجبات والملازم في مكان واحد — بضغط تلقائي للصور إلى WebP،
            وحذفها بعد المراجعة، وتقارير واتساب فورية لولي الأمر.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-2xl bg-brand-800 px-7 py-3.5 text-lg font-extrabold text-white shadow-glow transition hover:bg-brand-700"
            >
              <Zap className="h-5 w-5" />
              دخول بكودك الخاص
            </Link>
            <Link
              href="/login?demo=1"
              className="inline-flex items-center gap-2 rounded-2xl border border-brand-900/15 bg-white px-7 py-3.5 text-lg font-extrabold text-brand-900 transition hover:bg-mint"
            >
              تجربة الوضع التجريبي
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-6 text-sm font-bold text-charcoal/60">
            <span>✓ ضغط WebP تلقائي</span>
            <span>✓ حذف بعد المراجعة</span>
            <span>✓ ربط حصصي</span>
            <span>✓ PWA قابل للتثبيت</span>
          </div>
        </div>

        <div className="flex justify-center">
          <Mascot message="أهلاً بيك في MR-BODY! سجّل دخولك بكودك وخلّينا نبدأ رحلة التفوق" size={300} />
        </div>
      </section>

      {/* المميزات */}
      <section className="relative z-10 mx-auto max-w-6xl px-5 pb-20">
        <h2 className="mb-8 text-center text-3xl font-black text-brand-950">كل ما يحتاجه المدرس في مكان واحد</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title} className="transition hover:-translate-y-1 hover:shadow-soft">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-Chem/15 text-brand-800">{f.icon}</div>
              <h3 className="mb-1.5 text-lg font-extrabold text-brand-950">{f.title}</h3>
              <p className="leading-7 text-charcoal/65">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      <footer className="relative z-10 border-t border-brand-900/10 py-8 text-center text-sm text-charcoal/50">
        <BrandMark size="sm" className="opacity-80" /> — منصة متابعة الطلاب وأولياء الأمور © 2026
      </footer>
    </main>
  );
}
