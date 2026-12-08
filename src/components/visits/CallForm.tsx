import { useState } from 'react';
import { db } from '../../db/database';
import { X, Save } from 'lucide-react';

interface Props {
  customerId: number;
  onClose: () => void;
}

export default function CallForm({ customerId, onClose }: Props) {
  const [result, setResult] = useState<'answered' | 'no-answer' | 'busy' | 'wrong-number'>('answered');
  const [note, setNote] = useState('');

  const handleSave = async () => {
    await db.calls.add({
      customerId,
      result,
      note,
      date: Date.now(),
      createdAt: Date.now()
    });
    
    await db.customers.update(customerId, { lastContactAt: Date.now() });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[90] bg-bg flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-border bg-surface/90 backdrop-blur">
        <h2 className="font-bold text-lg text-primary">ثبت نتیجه تماس</h2>
        <button onClick={onClose} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-4 space-y-4 flex-1 overflow-y-auto">
        <div>
          <label className="text-xs text-muted block mb-1">نتیجه تماس</label>
          <select className="input" value={result} onChange={e => setResult(e.target.value as any)}>
            <option value="answered">پاسخ داد</option>
            <option value="no-answer">پاسخ نداد</option>
            <option value="busy">مشغول بود</option>
            <option value="wrong-number">شماره اشتباه</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-muted block mb-1">توضیحات تماس</label>
          <textarea className="input min-h-[100px]" value={note} onChange={e => setNote(e.target.value)} />
        </div>
        <button onClick={handleSave} className="btn-primary w-full py-3 flex justify-center gap-2">
          <Save className="w-5 h-5" /> ذخیره تماس
        </button>
      </div>
    </div>
  );
}
