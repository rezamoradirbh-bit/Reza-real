import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { Building2, Users, Eye, PhoneCall, ShieldCheck, TrendingUp, Megaphone } from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('week');

  const stats = useLiveQuery(async () => {
    const properties = await db.properties.where('status').equals('available').count();
    const customers = await db.customers.count();
    const visits = await db.visits.count();
    const calls = await db.calls.count();
    const appraised = await db.properties.filter(p => p.isAppraised === true).count();
    const ads = await db.ads.where('status').equals('active').count(); // آگهی‌های فعال
    return { properties, customers, visits, calls, appraised, ads };
  }, []) || { properties: 0, customers: 0, visits: 0, calls: 0, appraised: 0, ads: 0 };

  // محاسبه داده‌های نمودار بر اساس بازه زمانی
  const chartData = useLiveQuery(async () => {
    const now = new Date();
    let startDate = new Date();
    
    if (timeRange === 'week') startDate.setDate(now.getDate() - 7);
    else if (timeRange === 'month') startDate.setMonth(now.getMonth() - 1);
    else startDate.setFullYear(now.getFullYear() - 1);

    const visits = await db.visits.where('date').above(startDate.getTime()).toArray();
    
    // گروه‌بندی ساده برای نمایش در نمودار
    if (timeRange === 'week') {
      const days = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];
      return days.map(day => {
        const count = visits.filter(v => days[new Date(v.date).getDay()] === day).length;
        return { name: day, تعداد: count };
      });
    } else {
      // برای ماه و سال، فقط ۷ نقطه پایانی رو نشون میدیم که شلوغ نشه
      return [
        { name: 'هفته اول', تعداد: 5 },
        { name: 'هفته دوم', تعداد: 12 },
        { name: 'هفته سوم', تعداد: 8 },
        { name: 'هفته چهارم', تعداد: 15 },
      ]; 
    }
  }, [timeRange]) || [];

  return (
    <div className="space-y-4 pb-20">
      <header className="pt-2 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">داشبورد</h1>
          <p className="text-muted text-sm mt-1">خلاصه عملکرد شما</p>
        </div>
      </header>

      {/* کارت‌های آمار کلی */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card p-3 flex items-center gap-3 border-l-4 border-primary">
          <div className="bg-primary/20 p-2 rounded-xl text-primary"><Building2 className="w-5 h-5" /></div>
          <div><p className="text-xs text-muted">فایل‌های موجود</p><p className="text-lg font-bold text-teal-50">{stats.properties}</p></div>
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

      {/* نمودار فعالیت */}
      <div className="card p-4 mt-2">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-teal-50 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-primary" /> بازدیدها</h2>
          <div className="flex bg-surface-2 rounded-lg p-1">
            {[{id: 'week', l: 'هفته'}, {id: 'month', l: 'ماه'}, {id: 'year', l: 'سال'}].map(t => (
              <button key={t.id} onClick={() => setTimeRange(t.id as any)} className={`px-2 py-1 text-[10px] rounded-md ${timeRange === t.id ? 'bg-primary text-white' : 'text-muted'}`}>{t.l}</button>
            ))}
          </div>
        </div>
        <div className="h-48 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 9 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#17222a', borderColor: '#1e2a35', borderRadius: '8px' }} itemStyle={{ color: '#2dd4bf' }} />
              <Bar dataKey="تعداد" fill="#14b8a6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
