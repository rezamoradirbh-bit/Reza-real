import { useEffect, useState } from 'react';
import { Lock, KeyRound, Trash2, Calculator, ChevronLeft } from 'lucide-react';
import { isPinEnabled, setPin, disablePin, setRecovery, getRecoveryQuestion, wipeAllData } from '../auth/pinStore';
import { loadCalcSettings, defaultCalcSettings, CalcSettings } from '../utils/calculator';
import { setSetting } from '../db/database';
import CalculatorSettingsModal from '../components/CalculatorSettingsModal';

export default function Settings() {
  const [pinOn, setPinOn] = useState(false);
  const [showPinForm, setShowPinForm] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [recoveryQ, setRecoveryQ] = useState('');
  const [recoveryA, setRecoveryA] = useState('');
  const [savedQ, setSavedQ] = useState('');
  const [confirmWipe, setConfirmWipe] = useState(false);

  const [calc, setCalc] = useState<CalcSettings>(defaultCalcSettings);
  const [showCalcModal, setShowCalcModal] = useState(false);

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

  const handleSaveCalc = async (newSettings: CalcSettings) => {
    await setSetting('calc_settings', newSettings);
    setCalc(newSettings);
    alert('تنظیمات ماشین حساب ذخیره شد.');
  };

  return (
    <div className="space-y-4 pb-20">
      <header className="pt-2"><h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">تنظیمات</h1></header>

      {/* دکمه باز کردن ماشین حساب */}
      <section className="card p-1">
        <button onClick={() => setShowCalcModal(true)} className="w-full flex items-center justify-between p-3 active:bg-surface-2 rounded-xl transition">
          <div className="flex items-center gap-3">
            <div className="bg-primary/20 p-2 rounded-lg text-primary"><Calculator className="w-5 h-5" /></div>
            <div className="text-right">
              <h2 className="font-semibold text-teal-50">ماشین حساب قیمت‌گذاری</h2>
              <p className="text-xs text-muted">تنظیم قیمت محله‌ها و درصدها</p>
            </div>
          </div>
          <ChevronLeft className="w-5 h-5 text-muted" />
        </button>
      </section>

      {/* قفل اپ */}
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

      {showCalcModal && (
        <CalculatorSettingsModal initialSettings={calc} onSave={handleSaveCalc} onClose={() => setShowCalcModal(false)} />
      )}
    </div>
  );
}
