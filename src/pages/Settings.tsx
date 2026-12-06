import { useEffect, useState } from 'react';
import { Lock, KeyRound, Trash2 } from 'lucide-react';
import {
  isPinEnabled, setPin, disablePin, setRecovery,
  getRecoveryQuestion, wipeAllData
} from '../auth/pinStore';

export default function Settings() {
  const [pinOn, setPinOn] = useState(false);
  const [showPinForm, setShowPinForm] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [recoveryQ, setRecoveryQ] = useState('');
  const [recoveryA, setRecoveryA] = useState('');
  const [savedQ, setSavedQ] = useState('');
  const [confirmWipe, setConfirmWipe] = useState(false);

  useEffect(() => {
    (async () => {
      setPinOn(await isPinEnabled());
      setSavedQ(await getRecoveryQuestion());
    })();
  }, []);

  const savePin = async () => {
    if (newPin.length !== 4) return;
    await setPin(newPin);
    setPinOn(true);
    setNewPin('');
    setShowPinForm(false);
  };

  const togglePin = async () => {
    if (pinOn) {
      if (confirm('PIN غیرفعال شود؟')) {
        await disablePin();
        setPinOn(false);
      }
    } else {
      setShowPinForm(true);
    }
  };

  const saveRecovery = async () => {
    if (!recoveryQ || !recoveryA) return;
    await setRecovery(recoveryQ, recoveryA);
    setSavedQ(recoveryQ);
    setRecoveryA('');
    alert('ذخیره شد');
  };

  return (
    <div className="space-y-4">
      <header className="pt-2">
        <h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">تنظیمات</h1>
      </header>

      <section className="card p-4 space-y-3">
        <h2 className="font-semibold flex items-center gap-2">
          <Lock className="w-4 h-4 text-primary" /> قفل اپ
        </h2>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">PIN چهاررقمی</span>
          <button onClick={togglePin}
            className={`px-4 py-2 rounded-xl text-sm ${
              pinOn ? 'bg-success/20 text-success' : 'bg-surface-2 text-muted'
            }`}>
            {pinOn ? 'فعال' : 'غیرفعال'}
          </button>
        </div>
        {showPinForm && (
          <div className="space-y-2">
            <input value={newPin} onChange={e => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="PIN جدید (۴ رقم)" inputMode="numeric"
              className="input text-center text-lg tracking-[1em]" />
            <button onClick={savePin} className="btn-primary w-full">ذخیره PIN</button>
          </div>
        )}
      </section>

      <section className="card p-4 space-y-3">
        <h2 className="font-semibold flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-primary" /> سؤال بازیابی
        </h2>
        {savedQ && <p className="text-xs text-muted">سؤال فعلی: {savedQ}</p>}
        <input value={recoveryQ} onChange={e => setRecoveryQ(e.target.value)}
          placeholder="سؤال (مثلاً نام اولین معلم)" className="input" />
        <input value={recoveryA} onChange={e => setRecoveryA(e.target.value)}
          placeholder="پاسخ" className="input" />
        <button onClick={saveRecovery} className="btn-ghost w-full">ذخیره سؤال بازیابی</button>
      </section>

      <section className="card p-4 space-y-3 border-danger/30">
        <h2 className="font-semibold flex items-center gap-2 text-danger">
          <Trash2 className="w-4 h-4" /> پاک‌کردن همه داده‌ها
        </h2>
        <p className="text-xs text-muted">غیرقابل بازگشت. اول یک بکاپ بگیرید.</p>
        {!confirmWipe ? (
          <button onClick={() => setConfirmWipe(true)} className="btn-ghost w-full text-danger">
            پاک کردن همه داده‌ها
          </button>
        ) : (
          <div className="space-y-2">
            <p className="text-danger text-sm font-medium">مطمئنی؟ همه‌چیز پاک می‌شود.</p>
            <button onClick={wipeAllData} className="w-full bg-danger text-white py-3 rounded-xl font-medium">
              بله، پاک کن
            </button>
            <button onClick={() => setConfirmWipe(false)} className="btn-ghost w-full">انصراف</button>
          </div>
        )}
      </section>

      <div className="text-center text-xs text-muted py-4">
        نسخه ۰.۱.۰ — فاز ۰
      </div>
    </div>
  );
}
