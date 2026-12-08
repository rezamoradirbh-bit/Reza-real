import { useState, useEffect } from 'react';
import { db, Customer } from '../../db/database';
import { X, Save } from 'lucide-react';

interface Props {
  propertyId: number;
  onClose: () => void;
}

export default function PropertyVisitForm({ propertyId, onClose }: Props) {
  const [customerId, setCustomerId] = useState('');
  const [result, setResult] = useState<'interested' | 'not-interested' | 'follow-up' | 'next-appointment'>('interested');
  const [note, setNote] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    db.customers.toArray().then(setCustomers);
  }, []);

  const handleSave = async () => {
    if (!customerId) { alert('لطفاً مشتری را انتخاب کنید'); return; }
    
    await db.visits.add({
      propertyId,
      customerId: Number(customerId),
      result,
      note,
      date: Date.now(),
      createdAt: Date.now()
    });
    
    // آپدیت تاریخ آخرین فعالیت فایل و مشتری
    await db.properties.update(propertyId, { lastActivityAt: Date.now() });
    await db.customers.update(Number(customerId), { lastContactAt: Date.now() });
    
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[80] bg-bg flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-border bg-surface/90 backdrop-blur">
        <h2 className="font-bold text-lg text-primary">ثبت بازدید برای این فایل</h2>
        <button onClick={onClose} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-4 space-y-4 flex-1 overflow-y-auto">
        <div>
          <label className="text-xs text-muted block mb-1">مشتری بازدیدکننده</label>
          <select className="input" value={customerId} onChange={e => setCustomerId(e.target.value)}>
            <option value="">انتخاب کنید...</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-muted block mb-1">نتیجه بازدید</label>
          <select className="input" value={result} onChange={e => setResult(e.target.value as any)}>
            <option value="interested">علاقه‌مند بود</option>
            <option value="not-interested">نپسندید</option>
            <option value="follow-up">نیاز به پیگیری دارد</option>
            <option value="next-appointment">قرار بعدی گذاشتیم</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-muted block mb-1">توضیحات</label>
          <textarea className="input min-h-[100px]" value={note} onChange={e => setNote(e.target.value)} />
        </div>
        <button onClick={handleSave} className="btn-primary w-full py-3 flex justify-center gap-2">
          <Save className="w-5 h-5" /> ذخیره بازدید
        </button>
      </div>
    </div>
  );
}
