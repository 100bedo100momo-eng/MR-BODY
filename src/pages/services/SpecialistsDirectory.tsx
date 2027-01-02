import React, { useState } from 'react';
import { HeartHandshake, MapPin, MessageCircle, Search, Star, UserCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GOVERNORATES, SPECIALISTS, whatsappLink } from '../../data/mockData';
import type { Specialist } from '../../types';
import { Badge, IconTile, Modal, SectionHeader, TONE } from '../../components/common/UI';

export const SpecialistsDirectory: React.FC = () => {
  const { toast } = useApp();
  const [q, setQ] = useState('');
  const [gov, setGov] = useState('الكل');
  const [spec, setSpec] = useState('الكل');
  const [profile, setProfile] = useState<Specialist | null>(null);

  const specs = ['الكل', ...Array.from(new Set(SPECIALISTS.map((s) => s.specialty)))];
  const list = SPECIALISTS.filter((s) =>
    (gov === 'الكل' || s.governorate === gov) &&
    (spec === 'الكل' || s.specialty === spec) &&
    (q === '' || s.name.includes(q) || s.title.includes(q))
  );

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <IconTile icon={<UserCheck className="h-5 w-5" />} tone="blue" size="lg" />
          <div><h1 className="font-display text-lg font-bold">اختر أخصائياً أو مدرساً</h1><div className="text-xs muted">ملفات مهنية موثّقة وتقييمات حقيقية حسب التخصص والمحافظة</div></div>
        </div>
        <Badge tone="mint">{SPECIALISTS.length} متاحين الآن</Badge>
      </div>

      <div className="card-surface grid gap-2.5 p-4 sm:grid-cols-3">
        <div className="relative"><Search className="absolute right-3 top-3.5 h-4 w-4 muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث بالاسم أو التخصص..." className="input-field !pr-10" /></div>
        <select value={gov} onChange={(e) => setGov(e.target.value)} className="input-field text-xs"><option value="الكل">كل المحافظات</option>{GOVERNORATES.map((g) => <option key={g}>{g}</option>)}</select>
        <select value={spec} onChange={(e) => setSpec(e.target.value)} className="input-field text-xs">{specs.map((s) => <option key={s}>{s}</option>)}</select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((s) => (
          <div key={s.id} className="card-surface p-4">
            <div className="flex items-start gap-3">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-extrabold ${TONE[s.tone].bg} ${TONE[s.tone].darkBg} ${TONE[s.tone].fg}`}>{s.avatar}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5"><div className="truncate text-sm font-bold">{s.name}</div><Badge tone={s.available ? 'mint' : 'neutral'}>{s.available ? 'متاح' : 'ممتلئ'}</Badge></div>
                <div className="text-[11px] muted">{s.title}</div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] muted"><span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {s.governorate}</span><span className="flex items-center gap-1 text-amber-500"><Star className="h-3 w-3 fill-current" /> {s.rating} ({s.reviews})</span></div>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-6 muted">{s.bio}</p>
            <div className="mt-3 flex items-center justify-between border-t pt-3" style={{ borderColor: 'var(--border-soft)' }}>
              <div className="text-xs font-bold">{s.price} ج.م / جلسة <span className="text-[10px] muted">· {s.years} سنوات خبرة</span></div>
              <button onClick={() => setProfile(s)} className="btn-primary !px-3 !py-2 text-xs">الملف المهني</button>
            </div>
          </div>
        ))}
        {list.length === 0 && <div className="card-surface p-8 text-center text-sm muted col-span-full">لا توجد نتائج مطابقة، جرّب تغيير المحافظة أو التخصص.</div>}
      </div>

      <Modal open={!!profile} onClose={() => setProfile(null)} title="الملف المهني">
        {profile && <div className="space-y-4">
          <div className="flex items-center gap-3">
            <IconTile icon={<span className="font-bold">{profile.avatar}</span>} tone={profile.tone} size="lg" />
            <div><div className="font-display text-base font-bold">{profile.name}</div><div className="text-xs muted">{profile.title}</div></div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[['التقييم', `${profile.rating} ⭐`], ['الخبرة', `${profile.years} سنة`], ['الجلسات', `${profile.sessions}`]].map(([l, v]) => (
              <div key={l} className="rounded-xl border p-2.5" style={{ borderColor: 'var(--border-soft)' }}><div className="text-sm font-extrabold">{v}</div><div className="text-[10px] muted">{l}</div></div>
            ))}
          </div>
          <p className="text-xs leading-6 muted">{profile.bio}</p>
          <div className="flex gap-2">
            <a href={whatsappLink(`مرحباً، أرغب في حجز جلسة مع ${profile.name} عبر منصة مِداد`)} target="_blank" rel="noreferrer" className="btn-primary flex-1"><MessageCircle className="h-4 w-4" /> حجز عبر واتساب</a>
            <button onClick={() => { setProfile(null); toast('تم تسجيل طلب الحجز، سنتواصل معك لتأكيد الموعد ✓'); }} className="btn-ghost flex-1"><HeartHandshake className="h-4 w-4" /> حجز عبر المنصة</button>
          </div>
        </div>}
      </Modal>
    </div>
  );
};
