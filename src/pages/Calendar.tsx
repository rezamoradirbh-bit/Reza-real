import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, CalendarEvent } from '../db/database';
import jalaali from 'jalaali-js';
import { CheckCircle2, Circle, Clock, Plus, Archive, ChevronRight, ChevronLeft } from 'lucide-react';
import EventForm from '../components/calendar/EventForm';

export default function Calendar() {
  const [showForm, setShowForm] = useState(false);
  const [tab, setTab] = useState<'today' | 'archive'>('today');
  
  // تاریخ امروز
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(jalaali.toJalaali(today).jy);
  const [currentMonth, setCurrentMonth] = useState(jalaali.toJalaali(today).jm);
  
  // روز انتخاب شده (پیش‌فرض: امروز)
  const [selectedDate, setSelectedDate] = useState(new Date());

  const events = useLiveQuery(() => db.events.orderBy('date').toArray()) || [];

  // نام ماه‌های شمسی
  const monthNames = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  const weekDays = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

  // تغییر ماه
  const changeMonth = (dir: number) => {
    let newMonth = currentMonth + dir;
    let newYear = currentYear;
    if (newMonth > 12) { newMonth = 1; newYear++; }
    else if (newMonth < 1) { newMonth = 12; newYear--; }
    setCurrentMonth(newMonth);
    setCurrentYear(newYear);
  };

  // ساخت روزهای ماه
  const daysInMonth = jalaali.jalaaliMonthLength(currentYear, currentMonth);
  const firstDayOfMonth = jalaali.toGregorian(currentYear, currentMonth, 1);
  const firstDayDate = new Date(firstDayOfMonth.gy, firstDayOfMonth.gm - 1, firstDayOfMonth.gd);
  // روز هفته شروع ماه (شنبه=0، یکشنبه=1 ... جمعه=6)
  let startDayOfWeek = firstDayDate.getDay(); 
  startDayOfWeek = startDayOfWeek === 6 ? 0 : startDayOfWeek + 1; // تنظیم شنبه به عنوان روز اول

  // فیلتر کردن کارهای روز انتخاب شده
  const selectedStart = new Date(selectedDate).setHours(0, 0, 0, 0);
  const selectedEnd = new Date(selectedDate).setHours(23, 59, 59, 999);

  const filteredEvents = events.filter(e => {
    if (tab === 'today') return e.date >= selectedStart && e.date <= selectedEnd && !e.done;
    return e.done; // archive
  });

  const toggleEvent = async (id: number, currentDone: boolean) => {
    await db.events.update(id, { done: !currentDone });
  };

  const deleteEvent = async (id: number) => {
    if(confirm('این رویداد حذف شود؟')) await db.events.delete(id);
  };

  return (
    <div className="space-y-4 pb-24 relative min-h-screen">
      <header className="pt-2 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">تقویم</h1>
          <p className="text-muted text-sm mt-1">مدیریت قرارها و کارها</p>
        </div>
      </header>

      {/* تقویم گرافیکی اختصاصی */}
      <div className="card p-4">
        {/* هدر تقویم */}
        <div className="flex justify-between items-center mb-4">
          <button onClick={() => changeMonth(-1)} className="p-1 bg-surface-2 rounded-lg text-muted hover:text-primary"><ChevronRight className="w-5 h-5" /></button>
          <div className="font-bold text-lg text-primary">{monthNames[currentMonth - 1]} {currentYear}</div>
          <button onClick={() => changeMonth(1)} className="p-1 bg-surface-2 rounded-lg text-muted hover:text-primary"><ChevronLeft className="w-5 h-5" /></button>
        </div>

        {/* روزهای هفته */}
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {weekDays.map(d => <div key={d} className="text-xs text-muted font-bold py-1">{d}</div>)}
        </div>

        {/* روزهای ماه */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {/* روزهای خالی اول ماه */}
          {Array.from({ length: startDayOfWeek }).map((_, i) => <div key={`empty-${i}`} />)}
          
          {/* روزهای واقعی */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const gDate = jalaali.toGregorian(currentYear, currentMonth, day);
            const dateObj = new Date(gDate.gy, gDate.gm - 1, gDate.gd);
            const isSelected = dateObj.toDateString() === selectedDate.toDateString();
            const isToday = dateObj.toDateString() === today.toDateString();

            return (
              <button
                key={day}
                onClick={() => setSelectedDate(dateObj)}
                className={`aspect-square flex items-center justify-center rounded-lg text-sm transition
                  ${isSelected ? 'bg-primary text-white shadow-glow-sm' : isToday ? 'bg-primary/20 text-primary font-bold' : 'text-teal-50 hover:bg-surface-2'}
                `}
              >
                {day.toLocaleString('fa-IR')}
              </button>
            );
          })}
        </div>
      </div>

      {/* تب‌ها */}
      <div className="flex bg-surface-2 rounded-xl p-1">
        {[
          { id: 'today', label: 'کارهای این روز' },
          { id: 'archive', label: 'بایگانی انجام‌شده‌ها' }
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as any)} className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${tab === t.id ? 'bg-primary text-white shadow-glow-sm' : 'text-muted'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filteredEvents.length === 0 ? (
          <div className="text-center text-muted py-10 card">
            <Archive className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">کاری برای این روز ثبت نشده است.</p>
          </div>
        ) : (
          filteredEvents.map(e => (
            <div key={e.id} className={`card p-3 flex items-start gap-3 border-r-4 ${e.done ? 'border-success opacity-70' : 'border-primary'}`}>
              <button onClick={() => toggleEvent(e.id!, e.done)} className="mt-0.5">
                {e.done ? <CheckCircle2 className="w-5 h-5 text-success" /> : <Circle className="w-5 h-5 text-primary" />}
              </button>
              <div className="flex-1">
                <h3 className={`text-sm font-bold ${e.done ? 'text-muted line-through' : 'text-teal-50'}`}>{e.title}</h3>
                {e.note && <p className="text-xs text-muted mt-1">{e.note}</p>}
                <div className="flex items-center gap-2 mt-1 text-xs text-warning font-medium">
                  <Clock className="w-3 h-3" />
                  {new Date(e.date).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              <button onClick={() => deleteEvent(e.id!)} className="text-muted hover:text-danger p-1">✕</button>
            </div>
          ))
        )}
      </div>

      <button onClick={() => setShowForm(true)} className="fixed bottom-20 left-4 bg-primary text-white p-4 rounded-full shadow-glow z-40">
        <Plus className="w-6 h-6" />
      </button>

      {showForm && <EventForm initialDate={selectedDate} onClose={() => setShowForm(false)} />}
    </div>
  );
}
