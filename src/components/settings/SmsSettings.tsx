import { useState, useEffect } from 'react';
import { getSetting, setSetting } from '../../db/database';
import { X, MessageSquare, Save } from 'lucide-react';

export default function SmsSettings({ onClose }: { onClose: () => void }) {
  const [templateOwner, setTemplateOwner] = useState('');
  const [templateCustomer, setTemplateCustomer] = useState('');

  useEffect(() => {
    getSetting('sms_template_owner', 'سلام، برای پیگیری فایل شما تماس گرفتم.').then(setTemplateOwner);
    getSetting('sms_template_customer', 'سلام، فایل‌های جدیدی مطابق با درخواست شما موجود شد.').then(setTemplateCustomer);
  }, []);

  const save = async () => {
    await setSetting('sms_template_owner', templateOwner);
    await setSetting('sms_template_customer', templateCustomer);
    alert('ذخیره شد.'); onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] bg-bg/95 flex flex-col p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="font-bold text-lg text-primary">تنظیمات پیامک</h2>
        <button onClick={onClose} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>
      <div className="space-y-4">
        <div>
          <label className="text-xs text-muted block mb-1">پیام برای مالک:</label>
          <textarea className="input min-h-[100px]" value={templateOwner} onChange={e => setTemplateOwner(e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-muted block mb-1">پیام برای مشتری:</label>
          <textarea className="input min-h-[100px]" value={templateCustomer} onChange={e => setTemplateCustomer(e.target.value)} />
        </div>
        <button onClick={save} className="btn-primary w-full py-3 flex justify-center items-center gap-2"><Save className="w-5 h-5"/> ذخیره تغییرات</button>
      </div>
    </div>
  );
}
