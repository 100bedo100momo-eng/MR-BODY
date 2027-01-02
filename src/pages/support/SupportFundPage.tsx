import React, { useState } from 'react';
import { CheckCircle2, HeartHandshake, Lock, MessageCircle, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { whatsappLink } from '../../data/mockData';
import { Badge, IconTile } from '../../components/common/UI';

export const SupportFundPage: React.FC = () => {
  const { toast } = useApp();
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', child: '', grade: '', gov: 'القليوبية', note: '' });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="mx-auto max-w-2xl space-y-5 animate-fadeUp">
      <div className="card-surface bg-gradient-to-l from-[#ECFDF5] to-[var(--card-bg)] p-6 text-center dark:from-[#064E3B]/25">
        <IconTile icon={<HeartHandshake className="h-6 w-6" />} tone="mint" size="lg" className="mx-auto" />
        <h1 className="mt-3 font-display text-xl font-extrabold">صندوق الدعم والمسؤولية المجتمعية</h1>
        <p className="mt-2 text-sm leading-7 muted">كل طفل يستحق فرصة للتعلّم. نوفّر مقاعد مجانية أو منحاً جزئية لغير القادرين، بسرية تامة وكرامة كاملة، بلا أي إحراج أو بيانات مُعلنة.</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Badge tone="mint"><Lock className="h-3 w-3" /> بياناتك محفوظة بسرية</Badge>
          <Badge tone="blue"><ShieldCheck className="h-3 w-3" /> مراجعة إنسانية سريعة</Badge>
        </div>
      </div>

      {sent ? (
        <div className="card-surface p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <div className="mt-3 font-display text-lg font-bold">تم استلام طلبك بسرية تامة</div>
          <p className="mt-2 text-xs leading-6 muted">سيتواصل معك أحد أفراد فريق الدعم عبر الهاتف أو واتساب خلال ٤٨ ساعة لترتيب مقعد مجاني أو منحة مناسبة، دون أي أسئلة محرجة.</p>
          <a href={whatsappLink('أرغب في الاستفسار عن صندوق الدعم المجتمعي في منصة مِداد')} target="_blank" rel="noreferrer" className="btn-primary mt-4"><MessageCircle className="h-4 w-4" /> تواصل عبر واتساب</a>
        </div>
      ) : (
        <div className="card-surface p-5">
          <div className="mb-4 font-display text-sm font-bold">طلب منحة أو مكان مجاني</div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input value={form.name} onChange={set('name')} placeholder="اسم ولي الأمر" className="input-field" />
            <input value={form.phone} onChange={set('phone')} placeholder="رقم الهاتف للتواصل" className="input-field" dir="ltr" />
            <input value={form.child} onChange={set('child')} placeholder="اسم الطالب" className="input-field" />
            <input value={form.grade} onChange={set('grade')} placeholder="الصف الدراسي" className="input-field" />
            <select value={form.gov} onChange={set('gov')} className="input-field"><option>القليوبية</option><option>القاهرة</option><option>الجيزة</option><option>الإسكندرية</option><option>محافظة أخرى</option></select>
            <select className="input-field"><option>طلب مقعد مجاني كامل</option><option>طلب منحة جزئية</option><option>استشارة أسرية مجانية</option></select>
            <textarea value={form.note} onChange={set('note')} rows={3} placeholder="أي ملاحظة تودّ مشاركتها (اختياري)" className="input-field sm:col-span-2" />
          </div>
          <button onClick={() => { if (!form.name || !form.phone) return toast('يرجى إدخال الاسم ورقم الهاتف', 'error'); setSent(true); toast('تم إرسال الطلب بسرية ✓'); }}
            className="btn-navy mt-4 w-full">إرسال الطلب بسرية</button>
          <p className="mt-3 text-center text-[11px] muted">لا يُطلب أي إثبات مالي مُذلّ؛ يكفي تواصل ودي لترتيب ما يناسب طفلك.</p>
        </div>
      )}
    </div>
  );
};
