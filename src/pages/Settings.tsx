import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { Lock, KeyRound, Trash2, Calculator, ChevronLeft, MessageSquare, Send, CheckCircle2 } from 'lucide-react';
import { isPinEnabled, setPin, disablePin, setRecovery, getRecoveryQuestion, wipeAllData } from '../auth/pinStore';
import { loadCalcSettings, defaultCalcSettings, CalcSettings, formatPrice } from '../utils/calculator';
import { getSetting, setSetting } from '../db/database';
import CalculatorSettingsModal from '../components/CalculatorSettingsModal';

export default function Settings() {
  // States...
  const [pinOn, setPinOn] = useState(false);
  const [savedQ, setSavedQ] = useState('');
  const [calc, setCalc] = useState<CalcSettings>(defaultCalcSettings);
  const [showCalcModal, setShowCalcModal] = useState(false);
  
  // Bulk SMS State
  const [smsTarget, setSmsTarget] = useState<'owners' | 'customers'>('owners');
  const [smsText, setSmsText] = useState('');
  
  // Templates State
  const [templateOwner, setTemplateOwner] = useState('');
  const [templateCustomer, setTemplateCustomer] = useState('');

  const doneProperties = useLiveQuery(() => db.properties.where('status').equals('done').toArray(), []) || [];

  useEffect(() => {
    (async () => {
      setPinOn(await isPinEnabled());
      setSavedQ(await getRecoveryQuestion());
      setCalc(await loadCalcSettings());
      setTemplateOwner(await getSetting('sms_template_owner', 'سلام، برای پیگیری فایل شما تماس گرفتم.'));
      setTemplateCustomer(await getSetting('sms_template_customer', 'سلام، فایل‌های جدیدی مطابق با درخواست شما موجود شد.'));
    })();
  }, []);

  const handleSaveCalc = async (newSettings: CalcSettings) => {
    await setSetting('calc_settings', newSettings); setCalc(newSettings); setShowCalcModal(false); alert('ذخیره شد.');
  };

  const saveTemplates = async () => {
    await setSetting('sms_template_owner', templateOwner);
    await setSetting('sms_template_customer', templateCustomer);
    alert('متن پیام‌ها ذخیره شد.');
  };

  const handleBulkSms = () => {
    if (!smsText) return alert('متن پیام را وارد کنید');
    const count = smsTarget === 'owners' ? 10 : 20; // فقط شبیه‌سازی
    alert(`در حال ارسال پیام به ${count} نفر... (شبیه‌سازی)`);
  };

  return (
    <div className="space-y-4 pb-20">
      <header className="pt-2"><h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">تنظیمات</h1></header>

      {/* ماشین حساب */}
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

      {/* ارسال انبوه پیامک */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold flex items-center gap-2"><MessageSquare className="w-4 h-4 text-primary" /> ارسال انبوه پیامک</h2>
        <select className="input" value={smsTarget} onChange={e => setSmsTarget(e.target.value as any)}>
          <option value="owners">به تمام مالکین</option>
          <option value="customers">به تمام خریداران</option>
        </select>
        <textarea className="input min-h-[80px]" placeholder="متن پیام..." value={smsText} onChange={e => setSmsText(e.target.value)} />
        <button onClick={handleBulkSms} className="btn-primary w-full py-2 flex justify-center items-center gap-2 text-sm"><Send className="w-4 h-4"/> ارسال پیام</button>
      </section>

      {/* متن پیام‌های پیش‌فرض */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold flex items-center gap-2"><MessageSquare className="w-4 h-4 text-primary" /> متن پیام‌های آماده</h2>
        <div>
          <label className="text-xs text-muted block mb-1">پیام برای مالک (دکمه پیامک فایل):</label>
          <textarea className="input min-h-[60px]" value={templateOwner} onChange={e => setTemplateOwner(e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-muted block mb-1">پیام برای مشتری (دکمه پیامک مشتری):</label>
          <textarea className="input min-h-[60px]" value={templateCustomer} onChange={e => setTemplateCustomer(e.target.value)} />
        </div>
        <button onClick={saveTemplates} className="btn-ghost w-full py-2 text-sm border border-primary/30 text-primary">ذخیره متن‌ها</button>
      </section>

      {/* آرشیو فایل‌های انجام شده */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-success" /> آرشیو فایل‌های انجام‌شده</h2>
        {doneProperties.length === 0 ? (
          <p className="text-xs text-muted">هنوز فایلی به عنوان انجام‌شده ثبت نشده است.</p>
        ) : (
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {doneProperties.map(p => (
              <div key={p.id} className="bg-surface-2 p-2 rounded-lg flex justify-between items-center text-sm">
                <span>{p.address}</span>
                <span className="text-primary font-bold text-xs">{formatPrice(p.price)}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* قفل اپ */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold flex items-center gap-2"><Lock className="w-4 h-4 text-primary" /> قفل اپ</h2>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">PIN چهاررقمی</span>
          <button onClick={() => pinOn ? disablePin() : setPin('1234')} className={`px-4 py-2 rounded-xl text-sm ${pinOn ? 'bg-success/20 text-success' : 'bg-surface-2 text-muted'}`}>{pinOn ? 'فعال' : 'غیرفعال'}</button>
        </div>
      </section>

      {showCalcModal && <CalculatorSettingsModal initialSettings={calc} onSave={handleSaveCalc} onClose={() => setShowCalcModal(false)} />}
    </div>
  );
}
