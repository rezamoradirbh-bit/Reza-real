import { useState } from 'react';
import { db } from '../../db/database';
import { X, Save } from 'lucide-react';

interface Props {
  customerId: number;
  onClose: () => void;
}

export default function VisitForm({ customerId, onClose }: Props) {
  const [propertyId, setPropertyId] = useState('');
  const [result, setResult] = useState<'interested' | 'not-interested' | 'follow-up' | 'next-appointment'>('interested');
  const [note, setNote] = useState('');

  // گرفتن لیست فایل‌ها برای انتخاب
  const [properties, setProperties] = useState<any[]>([]);
  
  useState(() => {
    db.properties.where('status').equals('available').toArray().then(setProperties);
  });

  const handleSave = async () => {
    if (!propertyId) { alert('لطفاً فایل بازدید شده را انتخاب کنید'); return; }
    
    await db.visits.add({
      customerId,
      propertyId: Number(propertyId),
      result,
      note,
      date: Date.now(),
      createdAt: Date.now()
    });
    
    // آپدیت تاریخ آخرین تماس/فعالیت مشتری
    await db.customers.update(customerId, { lastContactAt: Date.now() });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[90] bg-bg flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-border bg-surface/90 backdrop-blur">
        <h2 className="font-bold text-lg text-primary">ثبت بازدید جدید</h2>
        <button onClick={onClose} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-4 space-y-4 flex-1 overflow-y-auto">
        <div>
          <label className="text-xs text-muted block mb-1">فایل بازدید شده</label>
          <select className="input" value={propertyId} onChange={e => setPropertyId(e.target.value)}>
            <option value="">انتخاب کنید...</option>
            {properties.map(p => (
              <option key={p.id} value={p.id}>{p.area} متر - {p.address}</option>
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
          <label className="text-xs text-muted block mb-1">توضیحات بازدید</label>
          <textarea className="input min-h-[100px]" value={note} onChange={e => setNote(e.target.value)} />
        </div>
        <button onClick={handleSave} className="btn-primary w-full py-3 flex justify-center gap-2">
          <Save className="w-5 h-5" /> ذخیره بازدید
        </button>
      </div>
    </div>
  );
}
