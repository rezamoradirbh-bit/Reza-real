import { useState } from 'react';
import { db, CalendarEvent } from '../../db/database';
import { X, Save } from 'lucide-react';

interface Props {
  initialDate?: Date;
  linkedId?: number;
  linkedType?: 'property' | 'customer';
  defaultTitle?: string;
  onClose: () => void;
}

export default function EventForm({ initialDate, linkedId, linkedType, defaultTitle, onClose }: Props) {
  // تنظیم تاریخ پیش‌فرض بر اساس روزی که در تقویم انتخاب شده
  const defaultDate = initialDate || new Date();
  const dateStrInit = `${defaultDate.getFullYear()}-${String(defaultDate.getMonth() + 1).padStart(2, '0')}-${String(defaultDate.getDate()).padStart(2, '0')}`;
  
  const [title, setTitle] = useState(defaultTitle || '');
  const [type, setType] = useState<CalendarEvent['type']>('custom');
  const [dateStr, setDateStr] = useState(dateStrInit);
  const [timeStr, setTimeStr] = useState('12:00');
  const [note, setNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) { alert('لطفاً عنوان کار را وارد کنید'); return; }
    
    setIsSaving(true);
    try {
      const [year, month, day] = dateStr.split('-').map(Number);
      const [hour, minute] = timeStr.split(':').map(Number);
      const dateObj = new Date(year, month - 1, day, hour, minute);
      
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
      
      alert('رویداد با موفقیت در تقویم ثبت شد.');
      onClose();
    } catch (error) {
      alert('خطا در ذخیره رویداد!');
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

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted mb-1 block">تاریخ</label>
            <input type="date" dir="ltr" className="input text-left" value={dateStr} onChange={e => setDateStr(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-muted mb-1 block">ساعت</label>
            <input type="time" dir="ltr" className="input text-left" value={timeStr} onChange={e => setTimeStr(e.target.value)} />
          </div>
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
