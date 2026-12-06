import { useEffect, useState } from 'react';
import { Lock, Delete, ShieldQuestion } from 'lucide-react';
import {
  isPinEnabled, verifyPin, getRecoveryQuestion, verifyRecoveryAnswer
} from './pinStore';

interface Props { children: React.ReactNode }

export default function PinGate({ children }: Props) {
  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPinInput] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'pin' | 'recovery'>('pin');
  const [recoveryQ, setRecoveryQ] = useState('');
  const [recoveryA, setRecoveryA] = useState('');

  useEffect(() => {
    (async () => {
      const enabledNow = await isPinEnabled();
      setEnabled(enabledNow);
      setLoading(false);
      if (!enabledNow) setUnlocked(true);
      else setRecoveryQ(await getRecoveryQuestion());
    })();
  }, []);

  useEffect(() => {
    if (pin.length === 4) {
      (async () => {
        const ok = await verifyPin(pin);
        if (ok) {
          setUnlocked(true);
          setError('');
        } else {
          setError('PIN اشتباه است');
          setPinInput('');
        }
      })();
    }
  }, [pin]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!enabled || unlocked) return <>{children}</>;

  const pressKey = (k: string) => {
    if (k === 'del') setPinInput(p => p.slice(0, -1));
    else if (pin.length < 4) setPinInput(p => p + k);
  };

  const submitRecovery = async () => {
    if (await verifyRecoveryAnswer(recoveryA)) {
      setUnlocked(true);
    } else {
      setError('پاسخ صحیح نیست');
      setRecoveryA('');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6">
      {mode === 'pin' ? (
        <>
          <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mb-6 shadow-glow">
            <Lock className="w-9 h-9 text-primary" />
          </div>
          <h1 className="text-xl font-bold text-teal-50 mb-2">ورود</h1>
          <p className="text-muted text-sm mb-8">PIN چهاررقمی خود را وارد کنید</p>

          <div className="flex gap-3 mb-8">
            {[0, 1, 2, 3].map(i => (
              <div key={i}
                className={`w-4 h-4 rounded-full transition-all ${
                  i < pin.length
                    ? 'bg-primary shadow-glow-sm scale-110'
                    : 'bg-surface-3'
                }`}
              />
            ))}
          </div>

          {error && <p className="text-danger text-sm mb-4">{error}</p>}

          <div className="grid grid-cols-3 gap-3 w-full max-w-[280px]">
            {[1,2,3,4,5,6,7,8,9].map(n => (
              <button key={n} onClick={() => pressKey(String(n))}
                className="aspect-square rounded-2xl bg-surface-2 border border-border text-2xl font-medium text-teal-50 hover:bg-surface-3 active:scale-95 transition">
                {n}
              </button>
            ))}
            <button onClick={() => setMode('recovery')}
              className="aspect-square rounded-2xl bg-surface-2 border border-border flex items-center justify-center text-muted">
              <ShieldQuestion className="w-5 h-5" />
            </button>
            <button onClick={() => pressKey('0')}
              className="aspect-square rounded-2xl bg-surface-2 border border-border text-2xl font-medium text-teal-50 active:scale-95 transition">
              0
            </button>
            <button onClick={() => pressKey('del')}
              className="aspect-square rounded-2xl bg-surface-2 border border-border flex items-center justify-center text-muted active:scale-95 transition">
              <Delete className="w-5 h-5" />
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mb-6 shadow-glow">
            <ShieldQuestion className="w-9 h-9 text-primary" />
          </div>
          <h1 className="text-xl font-bold text-teal-50 mb-2">بازیابی</h1>
          <p className="text-muted text-sm mb-6 text-center">{recoveryQ || 'سؤالی تنظیم نشده'}</p>
          <input value={recoveryA} onChange={e => setRecoveryA(e.target.value)}
            placeholder="پاسخ" className="input mb-4 max-w-[280px]" />
          {error && <p className="text-danger text-sm mb-4">{error}</p>}
          <button onClick={submitRecovery}
            className="btn-primary w-full max-w-[280px] mb-3">تأیید</button>
          <button onClick={() => { setMode('pin'); setError(''); }}
            className="text-muted text-sm">بازگشت</button>
        </>
      )}
    </div>
  );
}
