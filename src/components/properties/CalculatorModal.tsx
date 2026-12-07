import { useState } from 'react';
import { calculateEstimatedPrice, formatPrice, defaultCalcSettings } from '../../utils/calculator';
import { Property } from '../../db/database';
import { X } from 'lucide-react';

interface Props {
  onClose: () => void;
  onApply?: (price: number) => void;
}

export default function CalculatorModal({ onClose, onApply }: Props) {
  const [data, setData] = useState<Partial<Property>>({
    location: 'bahar-shomali',
    area: 100,
    isFirstKey: true,
    age: 0,
    renovation: 'clean',
    qualityLocation: 'medium',
    qualityLight: 'medium',
    qualityMap: 'medium',
    qualityCommon: 'medium',
    amenities: { parking: true, storage: true, elevator: true, balcony: true, patio: false },
    unitFloor: 2
  });

  const estimated = calculateEstimatedPrice(data);

  const update = (key: keyof Property, value: any) => setData(p => ({ ...p, [key]: value }));
  const updateAmenity = (key: string) => setData(p => ({ ...p, amenities: { ...p.amenities!, [key]: !p.amenities![key as keyof typeof p.amenities] } }));

  return (
    <div className="fixed inset-0 z-[60] bg-bg/95 flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-bold text-lg text-primary">ماشین حساب قیمت</h2>
        <button onClick={onClose} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">
        <div className="grid grid-cols-2 gap-3">
          <select className="input" value={data.location} onChange={e => update('location', e.target.value)}>
            <option value="bahar-shomali">بهار شمالی</option>
            <option value="bahar-jonoubi">بهار جنوبی</option>
            <option value="sazman-jonoub">سازمان جنوب</option>
            <option value="sazman-markaz">سازمان مرکز</option>
            <option value="sazman-shomali">سازمان شمال</option>
            <option value="jonoob-ferdos">جنوب فردوس</option>
            <option value="shomal-ferdos">شمال فردوس</option>
          </select>
          <input className="input text-left" dir="ltr" type="number" placeholder="متراژ" value={data.area || ''} onChange={e => update('area', Number(e.target.value))} />
        </div>

        <div className="flex gap-4 p-3 bg-surface-2 rounded-xl text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={data.isFirstKey} onChange={e => update('isFirstKey', e.target.checked)} className="accent-primary w-4 h-4" />
            کلید نخورده
          </label>
        </div>

        {!data.isFirstKey && (
          <input className="input text-left" dir="ltr" type="number" placeholder="سن بنا (سال)" value={data.age || ''} onChange={e => update('age', Number(e.target.value))} />
        )}

        <select className="input" value={data.renovation} onChange={e => update('renovation', e.target.value)}>
          <option value="clean">تمیز (بدون بازسازی)</option>
          <option value="done">بازسازی شده</option>
          <option value="not-done">بازسازی نشده</option>
        </select>

        <div className="space-y-2">
          {[{ label: 'لوکیشن', key: 'qualityLocation' }, { label: 'نور', key: 'qualityLight' }, { label: 'نقشه', key: 'qualityMap' }, { label: 'مشاعات', key: 'qualityCommon' }].map(q => (
            <div key={q.key} className="flex items-center justify-between bg-surface-2 p-2 rounded-lg">
              <span className="text-sm text-muted">{q.label}</span>
              <div className="flex gap-1">
                {['bad', 'medium', 'good'].map(v => (
                  <button key={v} onClick={() => update(q.key as any, v)} className={`px-3 py-1 text-xs rounded-md ${data[q.key as keyof Property] === v ? 'bg-primary text-white' : 'bg-bg text-muted'}`}>
                    {v === 'bad' ? 'بد' : v === 'medium' ? 'متوسط' : 'خوب'}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {['parking', 'storage', 'elevator', 'balcony'].map(am => (
            <button key={am} onClick={() => updateAmenity(am)} className={`px-3 py-2 rounded-lg text-xs border ${data.amenities?.[am as keyof typeof data.amenities] ? 'bg-primary/20 border-primary text-primary' : 'bg-surface-2 border-border text-muted'}`}>
              {am === 'parking' ? 'پارکینگ' : am === 'storage' ? 'انباری' : am === 'elevator' ? 'آسانسور' : 'بالکن'}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 bg-surface border-t border-border sticky bottom-0">
        <div className="flex justify-between items-center mb-4">
          <span className="text-muted">قیمت پیشنهادی:</span>
          <span className="text-xl font-bold text-primary">{formatPrice(estimated)}</span>
        </div>
        {onApply && (
          <button onClick={() => { onApply(estimated); onClose(); }} className="btn-primary w-full py-3">اعمال این قیمت روی فایل</button>
        )}
      </div>
    </div>
  );
}
