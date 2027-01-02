import React, { useState } from 'react';
import { CalendarDays, HeartHandshake, MapPin, MessageCircle, Phone, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GOVERNORATES, SPECIALISTS, whatsappLink } from '../../data/mockData';
import { Badge, IconTile, SectionHeader } from '../../components/common/UI';

export const ConsultationsPage: React.FC = () => {
  const { toast } = useApp();
  const [gov, setGov] = useState('القليوبية');
  const [spec, setSpec] = useState('تقييم وخطة فردية');
  const [channel, setChannel] = useState('واتساب');
  const [date, setDate] = useState('2027-01-05');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [booked, setBooked] = useState(false);

  const matches = SPECIALISTS.filter((s) => s.governorate === gov || s.specialty === spec).slice(0, 3);

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <IconTile icon={<HeartHandshake className="h-5 w-5" />} tone="pink" size="lg" />
          <div><h1 className="font-display text-lg font-bold">استشارات أولية للأسرة</h1><div className="text-xs muted">حجز سريع عبر المنصة أو واتساب مع ترشيحات حسب المحافظة والتخصص</div></div>
        </div>
        <Badge tone="mint">أول استشارة مجانية</Badge>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
        <div className="card-surface p-5">
          <SectionHeader title="احجز استشارتك" subtitle="نرشّح لك الأنسب ونؤكد الموعد خلال ساعات" />
          {booked ? (
            <div className="rounded-2xl bg-[#ECFDF5] p-6 text-center dark:bg-[#064E3B]/20">
              <CalendarDays className="mx-auto h-10 w-10 text-emerald-500" />
              <div className="mt-2 font-display font-bold">تم تسجيل طلب الاستشارة</div>
              <p className="mt-1 text-xs muted">سنؤكد لك الموعد في {date} عبر {channel} مع أحد المختصين في {gov}.</p>
              <a href={whatsappLink(`مرحباً، حجزت استشارة أولية عبر منصة مِداد باسم ${name} – ${gov} – ${spec} – الموعد ${date}`)} target="_blank" rel="noreferrer" className="btn-primary mt-4"><MessageCircle className="h-4 w-4" /> تأكيد عبر واتساب</a>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم ولي الأمر" className="input-field" />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="رقم الهاتف" className="input-field" dir="ltr" />
              <select value={gov} onChange={(e) => setGov(e.target.value)} className="input-field text-xs"><option value="الكل">اختر المحافظة</option>{GOVERNORATES.map((g) => <option key={g}>{g}</option>)}</select>
              <select value={spec} onChange={(e) => setSpec(e.target.value)} className="input-field text-xs"><option>تقييم وخطة فردية</option><option>اللغة والتخاطب</option><option>السلوك والقيم</option><option>المهارات الأكاديمية</option><option>التأهيل التكنولوجي</option></select>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field text-xs" />
              <div className="flex items-center gap-2">
                {['واتساب', 'مكالمة هاتفية'].map((c) => (
                  <button key={c} onClick={() => setChannel(c)} className={`btn-ghost flex-1 !py-3 text-xs ${channel === c ? '!border-[#0EA5E9] !text-[#0284C7]' : ''}`}>
                    {c === 'واتساب' ? <MessageCircle className="h-4 w-4" /> : <Phone className="h-4 w-4" />} {c}
                  </button>
                ))}
              </div>
              <button onClick={() => { if (!name || !phone) return toast('أدخل الاسم ورقم الهاتف أولاً', 'error'); setBooked(true); toast('تم تسجيل طلب الاستشارة ✓'); }}
                className="btn-primary sm:col-span-2"><CalendarDays className="h-4 w-4" /> تأكيد الحجز</button>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <SectionHeader title="ترشيحات مناسبة لك" subtitle={`حسب المحافظة: ${gov} والتخصص: ${spec}`} />
          {matches.map((s) => (
            <div key={s.id} className="card-surface flex items-center gap-3 p-3.5">
              <IconTile icon={<span className="text-xs font-bold">{s.avatar}</span>} tone={s.tone} />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold">{s.name}</div>
                <div className="text-[11px] muted">{s.specialty} · <MapPin className="inline h-3 w-3" /> {s.governorate}</div>
              </div>
              <Badge tone="mint">{s.rating} ⭐</Badge>
            </div>
          ))}
          <div className="card-surface flex items-start gap-2.5 bg-[#F0F9FF] p-4 text-xs leading-6 text-[#0369A1] dark:bg-[#0C4A6E]/20 dark:text-[#7DD3FC]">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0" /> لا تعرف أي تخصص يناسب طفلك؟ اطلب استشارة أولية مجانية وسنساعدك في اختيار المسار الصحيح بلا التزام.
          </div>
        </div>
      </div>
    </div>
  );
};
