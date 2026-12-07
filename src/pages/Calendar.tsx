import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, CalendarEvent } from '../db/database';
import jalaali from 'jalaali-js';
import { Calendar as CalIcon, CheckCircle2, Circle, Clock } from 'lucide-react';

export default function Calendar() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  // دریافت رویدادها از دیتابیس
  const events = useLiveQuery(() => db.events.orderBy('date').toArray()) || [];

  // تبدیل تاریخ میلادی به شمسی
  const jDate = jalaali.toJalaali(selectedDate);
  const monthNames = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  const currentMonthName = monthNames[jDate.jm - 1];

  // فیلتر کردن رویدادهای امروز
  const todayStart = new Date().setHours(0, 0, 0, 0);
  const todayEnd = new Date().setHours(23, 59, 59, 999);
  
  const todaysEvents = events.filter(e => e.date >= todayStart && e.date <= todayEnd && !e.done);
  const upcomingEvents = events.filter(e => e.date > todayEnd && !e.done).slice(0, 5); // ۵ رویداد آینده

  const toggleEvent = async (id: number, currentDone: boolean) => {
    await db.events.update(id, { done: !currentDone });
  };

  const EventRow = ({ event }: { event: CalendarEvent }) => (
    <div className="flex items-start gap-3 p-3 bg-surface-2 rounded-xl mb-2 border border-border">
      <button onClick={() => toggleEvent(event.id!, event.done)} className="mt-0.5">
        {event.done ? <CheckCircle2 className="w-5 h-5 text-success" /> : <Circle className="w-5 h-5 text-muted" />}
      </button>
      <div className="flex-1">
        <h3 className={`text-sm font-bold ${event.done ? 'text-muted line-through' : 'text-teal-50'}`}>{event.title}</h3>
        <div className="flex items-center gap-2 mt-1 text-xs text-muted">
          <Clock className="w-3 h-3" />
          {new Date(event.date).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4 pb-20">
      <header className="pt-2 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">تقویم</h1>
          <p className="text-muted text-sm mt-1">{jDate.jd} {currentMonthName} {jDate.jy}</p>
        </div>
        <button className="bg-primary/20 text-primary p-2 rounded-xl text-sm font-bold flex items-center gap-1">
          <CalIcon className="w-4 h-4" /> ماه جاری
        </button>
      </header>

      {/* کارهای امروز */}
      <div className="card p-4">
        <h2 className="font-bold text-teal-50 mb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          کارهای امروز ({todaysEvents.length})
        </h2>
        {todaysEvents.length > 0 ? (
          todaysEvents.map(e => <EventRow key={e.id} event={e} />)
        ) : (
          <p className="text-sm text-muted text-center py-4">امروز کار خاصی ثبت نشده است.</p>
        )}
      </div>

      {/* رویدادهای آینده */}
      <div className="card p-4">
        <h2 className="font-bold text-teal-50 mb-3">رویدادهای آینده</h2>
        {upcomingEvents.length > 0 ? (
          upcomingEvents.map(e => <EventRow key={e.id} event={e} />)
        ) : (
          <p className="text-sm text-muted text-center py-4">رویدادی در پیش نیست.</p>
        )}
      </div>
    </div>
  );
}
