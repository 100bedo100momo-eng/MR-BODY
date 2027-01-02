import React from 'react';
import { Bell, CheckCircle2, Laptop, MessageCircle, Smartphone, User } from 'lucide-react';
import { BRAND, waLink } from '../data/mockData';
import { Eyebrow, IconTile } from '../components/common/UI';
import { ParentLookupCard } from '../components/ParentLookupCard';

export const ParentFollowup: React.FC = () => (
  <div className="space-y-6 animate-fadeUp">
    <div className="rounded-3xl bg-[#0B1220] p-6 text-white">
      <Eyebrow dark>FOLLOW-UP · ولي الأمر في الصورة</Eyebrow>
      <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">تابع ابنك برقم الـ ID.. في ثانية واحدة</h1>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-300">الحضور، درجات الكويزات، امتحانات الشهر، ورصيد التعويض والتمديد.. كلها قدامك، وتقدر تشغّل الإشعارات على أكتر من جهاز.</p>
    </div>

    <ParentLookupCard />

    <div className="grid gap-3 sm:grid-cols-3">
      {[
        { icon: <Smartphone className="h-5 w-5" />, title: 'موبايل الأب والأم', desc: 'إشعارات فورية بدرجة الكويز وحضور المحاضرة على أكثر من جهاز في نفس الوقت.' },
        { icon: <Laptop className="h-5 w-5" />, title: 'الكمبيوتر', desc: 'نفس التقرير على الكمبيوتر بلا الحاجة لتثبيت تطبيق إضافي.' },
        { icon: <User className="h-5 w-5" />, title: 'المساعدين الأكاديميين', desc: 'بيتواصلوا أسبوعياً مع الطالب وولي الأمر لو فيه أي مشكلة علمية أو تأخر.' },
      ].map((c) => (
        <div key={c.title} className="card-surface p-4"><IconTile icon={c.icon} tone="blue" /><div className="mt-3 text-sm font-extrabold">{c.title}</div><p className="mt-1 text-[11px] leading-6 muted">{c.desc}</p></div>
      ))}
    </div>

    <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-5">
      <div className="flex items-center gap-3"><IconTile icon={<Bell className="h-5 w-5" />} tone="mint" /><div><div className="text-sm font-extrabold">محتاج مساعدة في المتابعة؟</div><div className="text-xs muted">الدعم الأكاديمي والفني متاح عبر واتساب {BRAND.whatsappLabel}</div></div></div>
      <a href={waLink('أرغب في الاستفسار عن متابعة ولي الأمر في Physics Pros')} target="_blank" rel="noreferrer" className="btn-primary"><MessageCircle className="h-4 w-4" /> كلّمنا واتساب</a>
    </div>
    <div className="flex items-center gap-1.5 text-xs muted"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> بيانات الطالب محمية ولا تظهر إلا بإدخال الـ ID الصحيح.</div>
  </div>
);
