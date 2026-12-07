import { useEffect, useState } from 'react';
import { Lock, KeyRound, Trash2, Calculator, Save } from 'lucide-react';
import { isPinEnabled, setPin, disablePin, setRecovery, getRecoveryQuestion, wipeAllData } from '../auth/pinStore';
import { loadCalcSettings, defaultCalcSettings, CalcSettings } from '../utils/calculator';
import { setSetting } from '../db/database';

export default function Settings() {
  const [pinOn, setPinOn] = useState(false);
  const [showPinForm, setShowPinForm] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [recoveryQ, setRecoveryQ] = useState('');
  const [recoveryA, setRecoveryA] = useState('');
  const [savedQ, setSavedQ] = useState('');
  const [confirmWipe, setConfirmWipe] = useState(false);

  const [calc, setCalc] = useState<CalcSettings>(defaultCalcSettings);

  useEffect(() => {
    (async () => {
      setPinOn(await isPinEnabled());
      setSavedQ(await getRecoveryQuestion());
      setCalc(await loadCalcSettings());
    })();
  }, []);

  const savePin = async () => {
    if (newPin.length !== 4) return;
    await setPin(newPin);
    setPinOn(true); setNewPin(''); setShowPinForm(false);
  };

  const togglePin = async () => {
    if (pinOn) { if (confirm('PIN غیرفعال شود؟')) { await disablePin(); setPinOn(false); } } 
    else { setShowPinForm(true); }
  };

  const saveRecovery = async () => {
    if (!recoveryQ || !recoveryA) return;
    await setRecovery(recoveryQ, recoveryA); setSavedQ(recoveryQ); setRecoveryA(''); alert('ذخیره شد');
  };

  const saveCalcSettings = async () => {
    await setSetting('calc_settings', calc);
    alert('تنظیمات ماشین حساب با موفقیت ذخیره شد.');
  };

  const updateBasePrice = (loc: string, val: number) => {
    setCalc(prev => ({ ...prev, basePrices: { ...prev.basePrices, [loc]: val } }));
  };

  const updatePercent = (key: string, val: number) => {
    setCalc(prev => ({ ...prev, percentages: { ...prev.percentages, [key]: val } }));
  };

  return (
    <div className="space-y-4 pb-20">
      <header className="pt-2"><h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">تنظیمات</h1></header>

      {/* ماشین حساب حرفه ای */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold flex items-center gap-2 text-primary">
          <Calculator className="w-5 h-5" /> ماشین حساب قیمت‌گذاری
        </h2>
        <p className="text-xs text-muted mb-2">قیمت پایه هر مترمربع در هر محله (تومان) را وارد کنید:</p>
        
        <div className="space-y-2">
          {Object.entries(calc.basePrices).map(([loc, price]) => (
            <div key={loc} className="flex items-center gap-2">
              <span className="text-xs w-24">{loc.replace('-', ' ')}</span>
              <input type="text" dir="ltr" className="input flex-1 text-left text-sm py-1" 
                value={price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")} 
                onChange={e => updateBasePrice(loc, Number(e.target.value.replace(/,/g, '')))} />
            </div>
          ))}
        </div>

        <h3 className="font-semibold text-sm mt-4 border-t border-border pt-2">درصدهای جریمه و پاداش</h3>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'کلید خورده', key: 'firstKeyDiscount' },
            { label: 'هر سال سن', key: 'ageDiscount' },
            { label: 'بازسازی شده', key: 'renovDoneBonus' },
            { label: 'بازسازی نشده', key: 'renovNotDonePenalty' },
            { label: 'وضعیت بد', key: 'qualityBad' },
            { label: 'وضعیت خوب', key: 'qualityGood' },
            { label: 'هر امکانات کسر', key: 'missingAmenity' },
            { label: 'طبقه اول', key: 'firstFloorPenalty' },
          ].map((p) => (
            <div key={p.key} className="flex items-center justify-between bg-surface-2 p-2 rounded-lg">
              <span className="text-xs text-muted">{p.label}</span>
              <div className="flex items-center">
                <input type="number" className="w-12 bg-bg border border-border rounded text-center text-sm py-1" 
                  value={calc.percentages[p.key as keyof typeof calc.percentages]} 
                  onChange={e => updatePercent(p.key, Number(e.target.value))} />
                <span className="text-xs text-muted mr-1">%</span>
              </div>
            </div>
          ))}
        </div>
        <button onClick={saveCalcSettings} className="btn-primary w-full mt-2 flex justify-center gap-2">
          <Save className="w-4 h-4" /> ذخیره تنظیمات ماشین حساب
        </button>
      </section>

      {/* قفل اپ و بقیه تنظیمات */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold flex items-center gap-2"><Lock className="w-4 h-4 text-primary" /> قفل اپ</h2>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">PIN چهاررقمی</span>
          <button onClick={togglePin} className={`px-4 py-2 rounded-xl text-sm ${pinOn ? 'bg-success/20 text-success' : 'bg-surface-2 text-muted'}`}>
            {pinOn ? 'فعال' : 'غیرفعال'}
          </button>
        </div>
        {showPinForm && (
          <div className="space-y-2">
            <input value={newPin} onChange={e => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="PIN جدید" className="input text-center text-lg tracking-[1em]" />
            <button onClick={savePin} className="btn-primary w-full">ذخیره PIN</button>
          </div>
        )}
      </section>

      <section className="card p-4 space-y-3">
        <h2 className="font-semibold flex items-center gap-2"><KeyRound className="w-4 h-4 text-primary" /> سؤال بازیابی</h2>
        {savedQ && <p className="text-xs text-muted">سؤال فعلی: {savedQ}</p>}
        <input value={recoveryQ} onChange={e => setRecoveryQ(e.target.value)} placeholder="سؤال" className="input" />
        <input value={recoveryA} onChange={e => setRecoveryA(e.target.value)} placeholder="پاسخ" className="input" />
        <button onClick={saveRecovery} className="btn-ghost w-full">ذخیره</button>
      </section>

      <section className="card p-4 space-y-3 border-danger/30">
        <h2 className="font-semibold flex items-center gap-2 text-danger"><Trash2 className="w-4 h-4" /> پاک‌کردن داده‌ها</h2>
        {!confirmWipe ? (
          <button onClick={() => setConfirmWipe(true)} className="btn-ghost w-full text-danger">پاک کردن همه داده‌ها</button>
        ) : (
          <div className="space-y-2">
            <p className="text-danger text-sm">مطمئنی؟</p>
            <button onClick={wipeAllData} className="w-full bg-danger text-white py-3 rounded-xl">بله، پاک کن</button>
            <button onClick={() => setConfirmWipe(false)} className="btn-ghost w-full">انصراف</button>
          </div>
        )}
      </section>
    </div>
  );
}
