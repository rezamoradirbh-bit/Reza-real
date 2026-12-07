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
  const [title, setTitle] = useState(defaultTitle || '');
  const [type, setType] = useState<CalendarEvent['type']>('custom');
  const [dateStr, setDateStr] = useState(
    initialDate ? initialDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
  );
  const [timeStr, setTimeStr] = useState('12:00');
  const [note, setNote] = useState('');

  const handleSave = async () => {
    if (!title) { alert('عنوان کار را وارد کنید'); return; }
    
    // ترکیب تاریخ و ساعت
    const dateTime = new Date(`${dateStr}T${timeStr}:00`).getTime();

    await db.events.add({
      title,
      type,
      date: dateTime,
      time: timeStr,
      done: false,
      note,
      linkedId,
      linkedType,
      createdAt: Date.now()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[80] bg-bg overflow-y-auto">
      <div className="sticky top-0 bg-bg/90 backdrop-blur-md flex items-center justify-between p-4 border-b border-border">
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
          <textarea className="input min-h-[100px]" value={note} onChange={e => setNote(e.target.value)} />
        </div>

        <button onClick={handleSave} className="btn-primary w-full py-3 flex justify-center gap-2">
          <Save className="w-5 h-5" /> ذخیره در تقویم
        </button>
      </div>
    </div>
  );
}
