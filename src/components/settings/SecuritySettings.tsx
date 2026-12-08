import { useState, useEffect } from 'react';
import { isPinEnabled, setPin, disablePin } from '../../auth/pinStore';
import { X, Lock } from 'lucide-react';

export default function SecuritySettings({ onClose }: { onClose: () => void }) {
  const [pinOn, setPinOn] = useState(false);
  const [newPin, setNewPin] = useState('');

  useEffect(() => { isPinEnabled().then(setPinOn); }, []);

  const handleSave = async () => {
    if (newPin.length !== 4) return alert('پین باید ۴ رقم باشد');
    await setPin(newPin); setPinOn(true); setNewPin(''); alert('پین فعال شد.');
  };

  return (
    <div className="fixed inset-0 z-[70] bg-bg/95 flex flex-col p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="font-bold text-lg text-primary">قفل اپلیکیشن</h2>
        <button onClick={onClose} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>
      <div className="space-y-4">
        <div className="flex items-center justify-between bg-surface-2 p-4 rounded-xl">
          <span className="text-sm font-bold">وضعیت پین</span>
          <span className={`px-3 py-1 rounded-full text-xs ${pinOn ? 'bg-success/20 text-success' : 'bg-surface-3 text-muted'}`}>{pinOn ? 'فعال' : 'غیرفعال'}</span>
        </div>
        
        {pinOn ? (
          <button onClick={async () => { await disablePin(); setPinOn(false); alert('پین غیرفعال شد.'); }} className="w-full bg-danger/10 text-danger py-3 rounded-xl font-bold">غیرفعال کردن پین</button>
        ) : (
          <div className="space-y-3">
            <input className="input text-center tracking-[1em]" placeholder="پین ۴ رقمی" maxLength={4} value={newPin} onChange={e => setNewPin(e.target.value)} />
            <button onClick={handleSave} className="btn-primary w-full py-3 flex justify-center items-center gap-2"><Lock className="w-5 h-5"/> تنظیم پین جدید</button>
          </div>
        )}
      </div>
    </div>
  );
}
