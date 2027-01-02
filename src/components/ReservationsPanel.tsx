import React, { useState } from 'react';
import {
  BookOpen, CalendarCheck, CheckCircle2, Clock, MapPin, Package,
  Users, Video,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BOOKS, EXAM_SLOTS, WORKSHOP_SLOTS } from '../data/mockData';
import { Badge, IconTile, SectionHeading, Tabs } from './common/UI';

export const ReservationsPanel: React.FC = () => {
  const { student, reservations, bookWorkshop, bookExam, bookBook } = useApp();
  const [tab, setTab] = useState('workshop');
  const stageSlots = WORKSHOP_SLOTS.filter((w) => w.stage === student.stage || w.stage === '3rd');

  return (
    <div className="space-y-5">
      <Tabs active={tab} onChange={setTab} items={[
        { id: 'workshop', label: 'Workshop Reservation', icon: <Users className="h-4 w-4" /> },
        { id: 'exam', label: 'Exam Reservation', icon: <CalendarCheck className="h-4 w-4" /> },
        { id: 'book', label: 'Book Reservation', icon: <BookOpen className="h-4 w-4" /> },
        { id: 'mine', label: `حجوزاتي (${reservations.length})`, icon: <Package className="h-4 w-4" /> },
      ]} />

      {tab === 'workshop' && (
        <div className="card-surface p-5">
          <SectionHeading eyebrow="WORKSHOP RESERVATION" title="احجز الـ Workshop المناسب لك" subtitle="في السنتر أو Zoom workshop لطلاب الأونلاين.. بعد الحجز المساعدون بيتواصلوا معاك للتنسيق" />
          <div className="grid gap-3 sm:grid-cols-2">
            {stageSlots.map((w) => (
              <div key={w.id} className="rounded-2xl border p-4" style={{ borderColor: 'var(--border-soft)' }}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Badge tone={w.mode === 'center' ? 'blue' : 'violet'}>{w.mode === 'center' ? 'في السنتر' : <><Video className="h-3 w-3" /> Zoom workshop</>}</Badge>
                  <span className="text-[11px] muted">{w.seatsLeft} مقعد متبقي</span>
                </div>
                <div className="text-sm font-bold">{w.title}</div>
                <div className="mt-2 flex flex-wrap gap-3 text-[11px] muted"><span>📅 {w.date}</span><span>🕒 {w.time}</span></div>
                <button onClick={() => bookWorkshop(w.title, `${w.mode === 'center' ? 'في السنتر' : 'Zoom workshop'} · ${w.date} · ${w.time}`)} className="btn-primary mt-4 w-full !py-2 text-xs">احجز ميعادك</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'exam' && (
        <div className="card-surface p-5">
          <SectionHeading eyebrow="EXAM RESERVATION" title="حجز امتحان الشهر في السنتر" subtitle="متاح حتى لطلاب الأونلاين.. اختار الميعاد اللي يناسبك وامتحن في السنتر" />
          <div className="space-y-2.5">
            {EXAM_SLOTS.map((e) => (
              <div key={e.id} className="row-hover flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4" style={{ borderColor: 'var(--border-soft)' }}>
                <div className="flex items-center gap-3">
                  <IconTile icon={<CalendarCheck className="h-5 w-5" />} tone="cyan" />
                  <div><div className="text-sm font-bold">{e.title}</div><div className="mt-0.5 flex flex-wrap gap-3 text-[11px] muted"><span>📅 {e.date}</span><span>🕒 {e.time}</span><span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {e.center}</span></div></div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="amber">{e.seatsLeft} متبقي</Badge>
                  <button onClick={() => bookExam(e.title, `${e.center} · ${e.date} · ${e.time}`)} className="btn-primary !px-3 !py-2 text-xs">احجز الميعاد</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'book' && (
        <div className="card-surface p-5">
          <SectionHeading eyebrow="BOOK RESERVATION" title="الملازم متاحة.. احجزها وتابع الشحن" subtitle="أسئلة من كل المصادر: بنك المعرفة، حصص مصر، الكتب الخارجية، وأسئلة الجمهورية" />
          <div className="grid gap-3 sm:grid-cols-3">
            {BOOKS.filter((b) => b.stage === student.stage).map((b) => (
              <div key={b.id} className="rounded-2xl border p-4" style={{ borderColor: 'var(--border-soft)' }}>
                <IconTile icon={<BookOpen className="h-5 w-5" />} tone="blue" />
                <div className="mt-3 text-sm font-bold">{b.title}</div>
                <p className="mt-1 text-[11px] leading-5 muted">{b.desc}</p>
                <div className="mt-3 font-display text-lg font-extrabold">{b.price} ج.م</div>
                <button onClick={() => bookBook(b.title, 'طلب جديد · قيد المراجعة ثم الشحن')} className="btn-primary mt-3 w-full !py-2 text-xs">احجز الملزمة</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'mine' && (
        <div className="card-surface p-5">
          <SectionHeading eyebrow="MY RESERVATIONS" title="حجوزاتي وحالة الطلبات" subtitle="كل حجوزات الـ Workshop والامتحان والملازم في مكان واحد" />
          <div className="space-y-2.5">
            {reservations.map((r) => (
              <div key={r.id} className="row-hover flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-xs" style={{ borderColor: 'var(--border-soft)' }}>
                <div className="flex items-center gap-3">
                  <IconTile icon={r.type === 'book' ? <BookOpen className="h-4 w-4" /> : r.type === 'exam' ? <CalendarCheck className="h-4 w-4" /> : <Users className="h-4 w-4" />}
                    tone={r.type === 'book' ? 'amber' : r.type === 'exam' ? 'cyan' : 'violet'} size="sm" />
                  <div><div className="font-bold">{r.itemTitle}</div><div className="text-[11px] muted">{r.detail} · {r.date} · {r.id}</div></div>
                </div>
                <Badge tone={r.status === 'مؤكّد' ? 'mint' : r.status === 'قيد الشحن' ? 'amber' : 'blue'}>{r.status === 'قيد الشحن' ? <><Clock className="h-3 w-3" /> {r.status}</> : <><CheckCircle2 className="h-3 w-3" /> {r.status}</>}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
