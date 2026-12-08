import { useRef } from 'react';
import { db } from '../../db/database';
import { X, Download, Upload } from 'lucide-react';

export default function BackupSettings({ onClose }: { onClose: () => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportData = async () => {
    const data: any = {};
    for (const table of db.tables) { data[table.name] = await table.toArray(); }
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `crm-backup-${new Date().toISOString().split('T')[0]}.json`; a.click();
    URL.revokeObjectURL(url);
  };

  const importData = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (!confirm('تمام اطلاعات فعلی پاک و با فایل پشتیبان جایگزین می‌شود. مطمئنید؟')) return;
        for (const table of db.tables) { await table.clear(); }
        for (const table of db.tables) { if (data[table.name]) await table.bulkAdd(data[table.name]); }
        alert('بازیابی انجام شد!'); window.location.reload();
      } catch (err) { alert('فایل نامعتبر است.'); }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-[70] bg-bg/95 flex flex-col p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="font-bold text-lg text-primary">پشتیبان‌گیری و بازیابی</h2>
        <button onClick={onClose} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>
      <div className="space-y-4">
        <p className="text-sm text-muted leading-6">برای جلوگیری از پاک شدن اطلاعات، حتماً یک نسخه پشتیبان تهیه کنید.</p>
        <button onClick={exportData} className="btn-primary w-full py-4 text-lg flex items-center justify-center gap-2"><Download className="w-6 h-6"/> دریافت فایل بکاپ</button>
        <button onClick={() => fileInputRef.current?.click()} className="btn-ghost w-full py-4 text-lg flex items-center justify-center gap-2 border border-primary text-primary"><Upload className="w-6 h-6"/> بازیابی از فایل</button>
        <input type="file" accept=".json" ref={fileInputRef} onChange={importData} className="hidden" />
      </div>
    </div>
  );
}
