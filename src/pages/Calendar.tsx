import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, CalendarEvent } from '../db/database';
import jalaali from 'jalaali-js';
import { CheckCircle2, Circle, Clock, Plus, Archive } from 'lucide-react';
import EventForm from '../components/calendar/EventForm';

export default function Calendar() {
  const [showForm, setShowForm] = useState(false);
  const [tab, setTab] = useState<'today' | 'upcoming' | 'archive'>('today');
  const [selectedDate] = useState(new Date());

  const jDate = jalaali.toJalaali(selectedDate);
  const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  
  const events = useLiveQuery(() => db.events.orderBy('date').toArray()) || [];

  const todayStart = new Date().setHours(0, 0, 0, 0);
  const todayEnd = new Date().setHours(23, 59, 59, 999);

  const filteredEvents = events.filter(e => {
    if (tab === 'today') return e.date >= todayStart && e.date <= todayEnd && !e.done;
    if (tab === 'upcoming') return e.date > todayEnd && !e.done;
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
          <p className="text-muted text-sm mt-1">{jDate.jd} {months[jDate.jm - 1]} {jDate.jy}</p>
        </div>
      </header>

      {/* تب‌ها */}
      <div className="flex bg-surface-2 rounded-xl p-1">
        {[
          { id: 'today', label: 'امروز' },
          { id: 'upcoming', label: 'آینده' },
          { id: 'archive', label: 'بایگانی' }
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
            <p className="text-sm">هیچ کاری در این بخش وجود ندارد.</p>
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

      {showForm && <EventForm onClose={() => setShowForm(false)} />}
    </div>
  );
}
