import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import jalaali from 'jalaali-js';
import { Building2, Users, Eye, PhoneCall, ShieldCheck, Megaphone, Plus, Minus, AlertCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  // --- ۱. خواندن تمام دیتاها به صورت زنده ---
  const properties = useLiveQuery(() => db.properties.toArray()) || [];
  const customers = useLiveQuery(() => db.customers.toArray()) || [];
  const visits = useLiveQuery(() => db.visits.toArray()) || [];
  const calls = useLiveQuery(() => db.calls.toArray()) || [];
  const ads = useLiveQuery(() => db.ads.toArray()) || [];
  const events = useLiveQuery(() => db.events.toArray()) || []; // برای هشدارهای پیگیری

  // --- ۲. محاسبه آمار کلی ---
  const availableProps = properties.filter(p => p.status === 'available');
  const appraisedProps = properties.filter(p => p.isAppraised === true);
  const activeAds = ads.filter(a => a.status === 'active');

  // --- ۳. هشدارهای پیگیری ---
  const now = Date.now();
  const fiveDays = 5 * 24 * 60 * 60 * 1000;
  const threeDays = 3 * 24 * 60 * 60 * 1000;
  const oldProps = availableProps.filter(p => (now - (p.lastActivityAt || p.createdAt)) > fiveDays);
  const oldCusts = customers.filter(c => (now - (c.lastContactAt || c.createdAt)) > threeDays);

  // --- ۴. ساخت داده‌های نمودار خطی (۷ روز اخیر) ---
  const chartData = [];
  const today = new Date();
  
  // تابعی برای گرفتن تاریخ شمسی به صورت روز (مثلاً ۱۲)
  const getJalaliDay = (date: Date) => {
    const j = jalaali.toJalaali(date);
    return j.jd.toLocaleString('fa-IR');
  };

  const getLocalDateString = (date: Date | number) => {
    const d = new Date(date);
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  };

  // ساخت ۷ روز گذشته
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    
    chartData.push({
      dateStr: getLocalDateString(d),
      name: i === 0 ? 'امروز' : getJalaliDay(d), // امروز یا تاریخ شمسی
      تماس: 0,
      بازدید: 0,
      کارشناسی: 0,
      آگهی: 0
    });
  }

  // تابع کمکی برای پیدا کردن روز و اضافه کردن به آمار
  const addToChart = (timestamp: number, type: 'تماس' | 'بازدید' | 'کارشناسی' | 'آگهی') => {
    const dateStr = getLocalDateString(timestamp);
    const dayObj = chartData.find(c => c.dateStr === dateStr);
    if (dayObj) dayObj[type] += 1;
  };

  // پر کردن نمودار از روی دیتابیس
  calls.forEach(c => addToChart(c.date, 'تماس'));
  visits.forEach(v => addToChart(v.date, 'بازدید'));
  ads.forEach(a => addToChart(a.date, 'آگهی'));
  
  // برای کارشناسی، از تاریخ فایل‌هایی که کارشناسی شدن استفاده می‌کنیم (اگر تاریخ داشته باشن)
  properties.forEach(p => {
    if (p.isAppraised && p.updatedAt) {
      addToChart(p.updatedAt, 'کارشناسی'); // فرض می‌کنیم زمان آپدیت، زمان کارشناسی بوده
    }
  });

  // --- ۵. توابع ثبت سریع (دکمه‌های + و -) ---
  const handleQuickAdd = async (type: string) => {
    if (type === 'call') {
      await db.calls.add({ result: 'answered', note: 'ثبت سریع از داشبورد', date: Date.now(), createdAt: Date.now() });
    } else if (type === 'visit') {
      await db.visits.add({ customerId: 0, propertyId: 0, result: 'follow-up', note: 'ثبت سریع از داشبورد', date: Date.now(), createdAt: Date.now() });
    } else if (type === 'appraisal') {
      // پیدا کردن یک فایل که کارشناسی نشده باشد
      const target = properties.find(p => !p.isAppraised);
      if (target) await db.properties.update(target.id!, { isAppraised: true, updatedAt: Date.now() });
    }
  };

  const handleQuickRemove = async (type: string) => {
    if (type === 'call' && calls.length > 0) {
      await db.calls.delete(calls[calls.length - 1].id!); // حذف آخرین تماس
    } else if (type === 'visit' && visits.length > 0) {
      await db.visits.delete(visits[visits.length - 1].id!);
    } else if (type === 'appraisal') {
      const appraised = properties.filter(p => p.isAppraised);
      if (appraised.length > 0) await db.properties.update(appraised[appraised.length - 1].id!, { isAppraised: false });
    }
  };

  // دکمه‌های کارت
  const ActionButtons = ({ type, onAdd, onRemove }: { type: string, onAdd: () => void, onRemove: () => void }) => (
    <div className="flex gap-2 w-full mt-3">
      <button onClick={onRemove} className="flex-1 bg-surface-2 py-2 rounded-xl text-muted hover:text-danger flex justify-center"><Minus className="w-4 h-4" /></button>
      <button onClick={onAdd} className="flex-1 bg-primary/20 text-primary py-2 rounded-xl hover:bg-primary hover:text-white transition flex justify-center"><Plus className="w-4 h-4" /></button>
    </div>
  );

  return (
    <div className="space-y-4 pb-20">
      <header className="pt-2">
        <h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">داشبورد</h1>
        <p className="text-muted text-sm mt-1">خلاصه عملکرد شما</p>
      </header>

      {(oldProps.length > 0 || oldCusts.length > 0) && (
        <div className="card p-4 border border-danger/30 bg-danger/5 mb-2">
          <h2 className="font-bold text-danger mb-3 flex items-center gap-2"><AlertCircle className="w-5 h-5" /> نیاز به پیگیری فوری</h2>
          <div className="space-y-2">
            {oldProps.slice(0, 2).map(p => (
              <div key={p.id} className="flex justify-between items-center bg-surface-2 p-2 rounded-lg text-xs">
                <span className="text-teal-50">فایل {p.ownerName} ({p.area} متر)</span>
                <span className="text-danger font-bold">+۵ روز</span>
              </div>
            ))}
            {oldCusts.slice(0, 2).map(c => (
              <div key={c.id} className="flex justify-between items-center bg-surface-2 p-2 rounded-lg text-xs">
                <span className="text-teal-50">مشتری {c.name}</span>
                <span className="text-warning font-bold">+۳ روز</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* کارت‌های بالا (آمار کلی) */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card p-3 flex items-center gap-3 border-l-4 border-primary">
          <div className="bg-primary/20 p-2 rounded-xl text-primary"><Building2 className="w-5 h-5" /></div>
          <div><p className="text-xs text-muted">فایل‌ها</p><p className="text-lg font-bold text-teal-50">{availableProps.length}</p></div>
        </div>
        <div className="card p-3 flex items-center gap-3 border-l-4 border-blue-500">
          <div className="bg-blue-500/20 p-2 rounded-xl text-blue-400"><Users className="w-5 h-5" /></div>
          <div><p className="text-xs text-muted">مشتریان</p><p className="text-lg font-bold text-teal-50">{customers.length}</p></div>
        </div>
      </div>

      {/* کارت‌های ثبت سریع با دکمه‌های + و - (مثل عکس) */}
      <div className="grid grid-cols-3 gap-2">
        <div className="card p-3 flex flex-col items-center justify-center text-center gap-1">
          <PhoneCall className="w-6 h-6 text-primary" />
          <p className="text-xs text-muted mt-1">تماس</p>
          <p className="text-lg font-bold text-teal-50 mb-1">{calls.length}</p>
          <ActionButtons type="call" onAdd={() => handleQuickAdd('call')} onRemove={() => handleQuickRemove('call')} />
        </div>
        <div className="card p-3 flex flex-col items-center justify-center text-center gap-1">
          <Eye className="w-6 h-6 text-gold" />
          <p className="text-xs text-muted mt-1">بازدید</p>
          <p className="text-lg font-bold text-teal-50 mb-1">{visits.length}</p>
          <ActionButtons type="visit" onAdd={() => handleQuickAdd('visit')} onRemove={() => handleQuickRemove('visit')} />
        </div>
        <div className="card p-3 flex flex-col items-center justify-center text-center gap-1">
          <ShieldCheck className="w-6 h-6 text-purple-400" />
          <p className="text-xs text-muted mt-1">کارشناسی</p>
          <p className="text-lg font-bold text-teal-50 mb-1">{appraisedProps.length}</p>
          <ActionButtons type="appraisal" onAdd={() => handleQuickAdd('appraisal')} onRemove={() => handleQuickRemove('appraisal')} />
        </div>
      </div>

      {/* نمودار خطی (دقیقاً مثل عکس) */}
      <div className="card p-4 mt-2">
        <h2 className="font-bold text-teal-50 mb-4">پیشرفت روزانه (۷ روز اخیر)</h2>
        <div className="h-64 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2a35" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#17222a', borderColor: '#1e2a35', borderRadius: '8px', fontFamily: 'Vazirmatn' }}
                itemStyle={{ fontSize: 12 }}
              />
              <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'Vazirmatn' }} />
              <Line type="monotone" dataKey="تماس" stroke="#14b8a6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="بازدید" stroke="#d4af37" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="کارشناسی" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="آگهی" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
