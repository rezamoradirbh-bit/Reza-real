import { useState } from 'react';
import { Calculator, MessageSquare, Download, Lock, ChevronLeft, Trash2, Archive } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { wipeAllData } from '../auth/pinStore';
import { loadCalcSettings, defaultCalcSettings, CalcSettings, formatPrice } from '../utils/calculator';
import { setSetting } from '../db/database';

// کامپوننت‌های جدید
import CalculatorSettingsModal from '../components/CalculatorSettingsModal';
import BackupSettings from '../components/settings/BackupSettings';
import SecuritySettings from '../components/settings/SecuritySettings';
import SmsSettings from '../components/settings/SmsSettings';

export default function Settings() {
  const [modal, setModal] = useState<'calc' | 'sms' | 'backup' | 'security' | 'archive' | null>(null);
  const [calc, setCalc] = useState<CalcSettings>(defaultCalcSettings);
  const [confirmWipe, setConfirmWipe] = useState(false);

  const doneProperties = useLiveQuery(() => db.properties.where('status').equals('done').toArray(), []) || [];

  const openCalc = async () => {
    setCalc(await loadCalcSettings());
    setModal('calc');
  };

  const handleSaveCalc = async (newSettings: CalcSettings) => {
    await setSetting('calc_settings', newSettings); setModal(null); alert('ذخیره شد.');
  };

  const MenuRow = ({ icon, title, desc, onClick, color = "text-primary", bg = "bg-primary/20" }: any) => (
    <button onClick={onClick} className="card p-4 w-full flex items-center justify-between active:bg-surface-2 transition">
      <div className="flex items-center gap-3 text-right">
        <div className={`${bg} p-2.5 rounded-xl ${color}`}>{icon}</div>
        <div>
          <h3 className="font-bold text-teal-50 text-sm">{title}</h3>
          <p className="text-[10px] text-muted mt-1">{desc}</p>
        </div>
      </div>
      <ChevronLeft className="w-5 h-5 text-muted" />
    </button>
  );

  return (
    <div className="space-y-4 pb-20">
      <header className="pt-2"><h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">تنظیمات</h1></header>

      <div className="space-y-3 mt-4">
        <MenuRow icon={<Calculator />} title="ماشین حساب قیمت‌گذاری" desc="تنظیم قیمت پایه محله‌ها و درصدها" onClick={openCalc} />
        <MenuRow icon={<MessageSquare />} title="متن پیام‌های آماده" desc="مدیریت متن پیامک مالک و مشتری" onClick={() => setModal('sms')} color="text-blue-400" bg="bg-blue-500/20" />
        <MenuRow icon={<Download />} title="پشتیبان‌گیری و بازیابی" desc="تهیه فایل بکاپ و انتقال اطلاعات" onClick={() => setModal('backup')} color="text-success" bg="bg-success/20" />
        <MenuRow icon={<Lock />} title="قفل اپلیکیشن (PIN)" desc="تنظیم رمز عبور برای ورود" onClick={() => setModal('security')} color="text-warning" bg="bg-warning/20" />
        
        <div className="border-t border-border my-2"></div>
        
        <MenuRow icon={<Archive />} title="آرشیو فایل‌های انجام‌شده" desc={`مشاهده ${doneProperties.length} فایل بسته‌شده`} onClick={() => setModal('archive')} color="text-teal-400" bg="bg-teal-500/20" />
        <MenuRow icon={<Trash2 />} title="پاک کردن اطلاعات" desc="حذف کل دیتابیس (با احتیاط)" onClick={() => setConfirmWipe(true)} color="text-danger" bg="bg-danger/20" />
      </div>

      {/* مودال‌ها */}
      {modal === 'calc' && <CalculatorSettingsModal initialSettings={calc} onSave={handleSaveCalc} onClose={() => setModal(null)} />}
      {modal === 'backup' && <BackupSettings onClose={() => setModal(null)} />}
      {modal === 'sms' && <SmsSettings onClose={() => setModal(null)} />}
      {modal === 'security' && <SecuritySettings onClose={() => setModal(null)} />}

      {/* مودال آرشیو */}
      {modal === 'archive' && (
        <div className="fixed inset-0 z-[70] bg-bg/95 flex flex-col p-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-bold text-lg text-primary">آرشیو فایل‌های بسته‌شده</h2>
            <button onClick={() => setModal(null)} className="p-2 bg-surface-2 rounded-full">✕</button>
          </div>
          <div className="space-y-2 overflow-y-auto flex-1">
            {doneProperties.length === 0 ? <p className="text-muted text-sm text-center">آرشیو خالی است.</p> : doneProperties.map(p => (
              <div key={p.id} className="bg-surface-2 p-3 rounded-xl flex justify-between items-center text-sm border border-border">
                <span>{p.ownerName} ({p.area} متر)</span>
                <span className="text-primary font-bold">{formatPrice(p.price)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* تایید پاک کردن */}
      {confirmWipe && (
        <div className="fixed inset-0 z-[80] bg-bg/95 flex flex-col items-center justify-center p-6 text-center">
          <Trash2 className="w-16 h-16 text-danger mb-4" />
          <h2 className="text-xl font-bold text-teal-50 mb-2">پاک کردن همه اطلاعات؟</h2>
          <p className="text-sm text-muted mb-6">این عمل غیرقابل بازگشت است. آیا از فایل بکاپ خود مطمئن هستید؟</p>
          <button onClick={wipeAllData} className="w-full bg-danger text-white py-4 rounded-xl font-bold mb-2">بله، همه‌چیز پاک شود</button>
          <button onClick={() => setConfirmWipe(false)} className="w-full bg-surface-2 py-4 rounded-xl text-sm">انصراف</button>
        </div>
      )}
    </div>
  );
}
