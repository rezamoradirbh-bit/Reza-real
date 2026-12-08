import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { Building2, Users, Eye, PhoneCall, ShieldCheck, TrendingUp, Megaphone } from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const [timeRange, setTimeRange] = useState<'week' | 'month'>('week');

  // ۱. آمار کلی
  const stats = useLiveQuery(async () => {
    const properties = await db.properties.where('status').equals('available').count();
    const customers = await db.customers.count();
    const visits = await db.visits.count();
    const calls = await db.calls.count();
    const appraised = await db.properties.filter(p => p.isAppraised === true).count();
    const ads = await db.ads.where('status').equals('active').count();
    return { properties, customers, visits, calls, appraised, ads };
  }, []) || { properties: 0, customers: 0, visits: 0, calls: 0, appraised: 0, ads: 0 };

  // ۲. محاسبه نمودار ۷ روز اخیر (هماهنگ با دیتابیس)
  const chartData = useLiveQuery(async () => {
    const now = new Date();
    const last7Days = [];
    
    // ساخت آرایه ۷ روز گذشته (از ۶ روز پیش تا امروز)
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      
      // استفاده از Intl برای گرفتن نام روز به فارسی
      const dayName = new Intl.DateTimeFormat('fa-IR', { weekday: 'narrow' }).format(d);
      
      last7Days.push({
        timestamp: d.getTime(),
        name: dayName,
        بازدید: 0
      });
    }

    // گرفتن تمام بازدیدها
    const visits = await db.visits.toArray();
    
    // تطبیق بازدیدها با روزهای هفته
    visits.forEach(v => {
      const vDate = new Date(v.date);
      vDate.setHours(0, 0, 0, 0);
      const vTime = vDate.getTime();
      
      const dayObj = last7Days.find(d => d.timestamp === vTime);
      if (dayObj) dayObj.بازدید += 1;
    });

    return last7Days;
  }, [timeRange]) || [];

  return (
    <div className="space-y-4 pb-20">
      <header className="pt-2">
        <h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">داشبورد</h1>
        <p className="text-muted text-sm mt-1">خلاصه عملکرد شما</p>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <div className="card p-3 flex items-center gap-3 border-l-4 border-primary">
          <div className="bg-primary/20 p-2 rounded-xl text-primary"><Building2 className="w-5 h-5" /></div>
          <div><p className="text-xs text-muted">فایل‌ها</p><p className="text-lg font-bold text-teal-50">{stats.properties}</p></div>
        </div>
        <div className="card p-3 flex items-center gap-3 border-l-4 border-blue-500">
          <div className="bg-blue-500/20 p-2 rounded-xl text-blue-400"><Users className="w-5 h-5" /></div>
          <div><p className="text-xs text-muted">مشتریان</p><p className="text-lg font-bold text-teal-50">{stats.customers}</p></div>
        </div>
        <div className="card p-3 flex items-center gap-3 border-l-4 border-success">
          <div className="bg-success/20 p-2 rounded-xl text-success"><Eye className="w-5 h-5" /></div>
          <div><p className="text-xs text-muted">بازدیدها</p><p className="text-lg font-bold text-teal-50">{stats.visits}</p></div>
        </div>
        <div className="card p-3 flex items-center gap-3 border-l-4 border-warning">
          <div className="bg-warning/20 p-2 rounded-xl text-warning"><PhoneCall className="w-5 h-5" /></div>
          <div><p className="text-xs text-muted">تماس‌ها</p><p className="text-lg font-bold text-teal-50">{stats.calls}</p></div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="card p-3 flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-gold" />
          <div><p className="text-xs text-muted">کارشناسی شده</p><p className="text-sm font-bold">{stats.appraised} فایل</p></div>
        </div>
        <div className="card p-3 flex items-center gap-3">
          <Megaphone className="w-6 h-6 text-purple-400" />
          <div><p className="text-xs text-muted">آگهی‌های فعال</p><p className="text-sm font-bold">{stats.ads} آگهی</p></div>
        </div>
      </div>

      {/* نمودار */}
      <div className="card p-4 mt-2">
        <h2 className="font-bold text-teal-50 flex items-center gap-2 mb-4"><TrendingUp className="w-5 h-5 text-primary" /> بازدیدهای ۷ روز اخیر</h2>
        <div className="h-48 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12, fontFamily: 'Vazirmatn' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#17222a', borderColor: '#1e2a35', borderRadius: '8px', fontFamily: 'Vazirmatn' }} itemStyle={{ color: '#2dd4bf' }} />
              <Bar dataKey="بازدید" fill="#14b8a6" radius={[4, 4, 0, 0]} barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
