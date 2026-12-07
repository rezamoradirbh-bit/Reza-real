import { useState } from 'react';
import { CalcSettings } from '../utils/calculator';
import { X, Save } from 'lucide-react';

interface Props {
  initialSettings: CalcSettings;
  onSave: (settings: CalcSettings) => void;
  onClose: () => void;
}

export default function CalculatorSettingsModal({ initialSettings, onSave, onClose }: Props) {
  const [settings, setSettings] = useState<CalcSettings>(initialSettings);

  const updateBasePrice = (loc: string, val: string) => {
    const num = Number(val.replace(/,/g, '')) || 0;
    setSettings(prev => ({ ...prev, basePrices: { ...prev.basePrices, [loc]: num } }));
  };

  const updatePercent = (key: string, val: string) => {
    const num = Number(val) || 0;
    setSettings(prev => ({ ...prev, percentages: { ...prev.percentages, [key]: num } }));
  };

  return (
    <div className="fixed inset-0 z-[70] bg-bg overflow-y-auto pb-24">
      <div className="sticky top-0 bg-bg/90 backdrop-blur-md z-10 flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-bold text-lg text-primary">تنظیمات ماشین حساب</h2>
        <button onClick={onClose} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>

      <div className="p-4 space-y-6">
        {/* قیمت‌های پایه */}
        <div className="card p-4">
          <h3 className="font-bold text-sm mb-3">قیمت پایه هر متر (تومان)</h3>
          <div className="space-y-3">
            {Object.entries(settings.basePrices).map(([loc, price]) => (
              <div key={loc} className="flex flex-col gap-1">
                <label className="text-xs text-muted">{loc.replace('-', ' ')}</label>
                <input 
                  type="text" 
                  inputMode="numeric"
                  dir="ltr" 
                  className="input text-left" 
                  value={price ? price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ''} 
                  onChange={e => updateBasePrice(loc, e.target.value)} 
                />
              </div>
            ))}
          </div>
        </div>

        {/* درصدها */}
        <div className="card p-4">
          <h3 className="font-bold text-sm mb-3">درصدهای جریمه و پاداش</h3>
          <div className="grid grid-cols-1 gap-3">
            {[
              { label: 'کسر بابت کلید خورده', key: 'firstKeyDiscount' },
              { label: 'کسر بابت هر سال سن', key: 'ageDiscount' },
              { label: 'پاداش بازسازی شده', key: 'renovDoneBonus' },
              { label: 'جریمه بازسازی نشده', key: 'renovNotDonePenalty' },
              { label: 'جریمه وضعیت بد', key: 'qualityBad' },
              { label: 'پاداش وضعیت خوب', key: 'qualityGood' },
              { label: 'جریمه نبود هر امکانات', key: 'missingAmenity' },
              { label: 'جریمه طبقه اول', key: 'firstFloorPenalty' },
            ].map((p) => (
              <div key={p.key} className="flex items-center justify-between bg-surface-2 p-3 rounded-xl">
                <span className="text-sm text-teal-50">{p.label}</span>
                <div className="flex items-center gap-2">
                  <input 
                    type="text" 
                    inputMode="numeric"
                    className="w-16 bg-bg border border-border rounded-lg text-center text-sm py-2" 
                    value={settings.percentages[p.key as keyof typeof settings.percentages]} 
                    onChange={e => updatePercent(p.key, e.target.value)} 
                  />
                  <span className="text-primary font-bold">%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button onClick={() => { onSave(settings); onClose(); }} className="btn-primary w-full flex justify-center items-center gap-2 py-4">
          <Save className="w-5 h-5" /> ذخیره تنظیمات
        </button>
      </div>
    </div>
  );
}
