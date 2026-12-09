import { useState } from 'react';
import { db, CalendarEvent } from '../../db/database';
import jalaali from 'jalaali-js';
import { X, Save } from 'lucide-react';

interface Props {
  initialDate?: Date;
  linkedId?: number;
  linkedType?: 'property' | 'customer';
  defaultTitle?: string;
  onClose: () => void;
}

export default function EventForm({ initialDate, linkedId, linkedType, defaultTitle, onClose }: Props) {
  // بررسی اینکه تاریخ ورودی معتبره یا نه
  const safeDate = (initialDate && !isNaN(initialDate.getTime())) ? initialDate : new Date();
  const initialJalali = jalaali.toJalaali(safeDate);
  
  const [title, setTitle] = useState(defaultTitle || '');
  const [type, setType] = useState<CalendarEvent['type']>('custom');
  
  const [jy, setJy] = useState(initialJalali.jy);
  const [jm, setJm] = useState(initialJalali.jm);
  const [jd, setJd] = useState(initialJalali.jd);
  
  const [timeStr, setTimeStr] = useState('12:00');
  const [note, setNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const monthNames = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  const daysInMonth = jalaali.jalaaliMonthLength(jy, jm);

  const handleSave = async () => {
    if (!title.trim()) { alert('لطفاً عنوان کار را وارد کنید'); return; }
    
    setIsSaving(true);
    try {
      const gregorian = jalaali.toGregorian(jy, jm, jd);
      
      // خواندن امن ساعت (اگر خالی بود پیش‌فرض 12:00)
      let hour = 12, minute = 0;
      if (timeStr && timeStr.includes(':')) {
        const parts = timeStr.split(':');
        hour = Number(parts[0]) || 0;
        minute = Number(parts[1]) || 0;
      }
      
      const dateObj = new Date(gregorian.gy, gregorian.gm - 1, gregorian.gd, hour, minute);
      
      if (isNaN(dateObj.getTime())) {
        throw new Error('تاریخ نامعتبر است');
      }

      await db.events.add({
        title: title.trim(),
        type,
        date: dateObj.getTime(),
        time: timeStr,
        done: false,
        note: note.trim(),
        linkedId,
        linkedType,
        createdAt: Date.now()
      });
      
      alert('رویداد با موفقیت ثبت شد.');
      onClose();
    } catch (error: any) {
      alert('خطا در ذخیره: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] bg-bg overflow-y-auto">
      <div className="sticky top-0 bg-bg/95 backdrop-blur-md flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-bold text-lg text-primary">ثبت کار جدید</h2>
        <button onClick={onClose} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>

      <div className="p-4 space-y-4">
        <div>
          <label className="text-xs text-muted mb-1 block">عنوان کار / قرار</label>
          <input className="input" value={title} onChange={e => setTitle(e.target.value)} placeholder="مثلاً: تماس با مالک" />
        </div>

        <div>
          <label className="text-xs text-muted mb-1 block">تاریخ (شمسی)</label>
          <div className="grid grid-cols-3 gap-2">
            <select className="input text-center" value={jy} onChange={e => setJy(Number(e.target.value))}>
              {[jy-1, jy, jy+1, jy+2].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <select className="input text-center" value={jm} onChange={e => setJm(Number(e.target.value))}>
              {monthNames.map((m, idx) => <option key={idx+1} value={idx+1}>{m}</option>)}
            </select>
            <select className="input text-center" value={jd} onChange={e => setJd(Number(e.target.value))}>
              {Array.from({ length: daysInMonth }).map((_, i) => <option key={i+1} value={i+1}>{i+1}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs text-muted mb-1 block">ساعت</label>
          <input type="time" dir="ltr" className="input text-left" value={timeStr} onChange={e => setTimeStr(e.target.value)} />
        </div>

        <div>
          <label className="text-xs text-muted mb-1 block">نوع کار</label>
          <select className="input" value={type} onChange={e => setType(e.target.value as any)}>
            <option value="custom">عمومی</option>
            <option value="call">تماس تلفنی</option>
            <option value="visit">بازدید</option>
            <option value="vacate">تخلیه</option>
            <option value="appraisal">کارشناسی</option>
          </select>
        </div>

        <div>
          <label className="text-xs text-muted mb-1 block">توضیحات</label>
          <textarea className="input min-h-[100px]" value={note} onChange={e => setNote(e.target.value)} placeholder="جزئیات..." />
        </div>

        <button onClick={handleSave} disabled={isSaving} className="btn-primary w-full py-4 flex justify-center gap-2">
          <Save className="w-5 h-5" /> {isSaving ? 'در حال ذخیره...' : 'ذخیره در تقویم'}
        </button>
      </div>
    </div>
  );
}
