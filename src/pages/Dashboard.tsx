import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { Building2, Users, Eye, PhoneCall, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  // دریافت آمار از دیتابیس
  const stats = useLiveQuery(async () => {
    const properties = await db.properties.where('status').equals('available').count();
    const customers = await db.customers.count();
    const visits = await db.visits.count();
    const calls = await db.calls.count();
    return { properties, customers, visits, calls };
  }, []) || { properties: 0, customers: 0, visits: 0, calls: 0 };

  // داده‌های تستی برای نمودار (بعداً به دیتابیس واقعی وصل میشه)
  const chartData = [
    { name: 'شنبه', visits: 4 },
    { name: 'یکشنبه', visits: 7 },
    { name: 'دوشنبه', visits: 5 },
    { name: 'سه‌شنبه', visits: 9 },
    { name: 'چهارشنبه', visits: 12 },
    { name: 'پنجشنبه', visits: 8 },
    { name: 'جمعه', visits: 3 },
  ];

  return (
    <div className="space-y-4 pb-20">
      <header className="pt-2">
        <h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">داشبورد</h1>
        <p className="text-muted text-sm mt-1">نمای کلی فعالیت‌های شما</p>
      </header>

      {/* کارت‌های آمار */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card p-4 flex items-center gap-3">
          <div className="bg-primary/20 p-3 rounded-xl text-primary"><Building2 className="w-6 h-6" /></div>
          <div>
            <p className="text-xs text-muted">فایل‌های موجود</p>
            <p className="text-xl font-bold text-teal-50">{stats.properties}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="bg-blue-500/20 p-3 rounded-xl text-blue-400"><Users className="w-6 h-6" /></div>
          <div>
            <p className="text-xs text-muted">مشتریان</p>
            <p className="text-xl font-bold text-teal-50">{stats.customers}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="bg-success/20 p-3 rounded-xl text-success"><Eye className="w-6 h-6" /></div>
          <div>
            <p className="text-xs text-muted">بازدیدها</p>
            <p className="text-xl font-bold text-teal-50">{stats.visits}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="bg-warning/20 p-3 rounded-xl text-warning"><PhoneCall className="w-6 h-6" /></div>
          <div>
            <p className="text-xs text-muted">تماس‌ها</p>
            <p className="text-xl font-bold text-teal-50">{stats.calls}</p>
          </div>
        </div>
      </div>

      {/* نمودار فعالیت */}
      <div className="card p-4">
        <h2 className="font-bold text-teal-50 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" /> بازدیدهای هفته اخیر
        </h2>
        <div className="h-48 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#17222a', borderColor: '#1e2a35', borderRadius: '8px' }}
                itemStyle={{ color: '#2dd4bf' }}
              />
              <Bar dataKey="visits" fill="#14b8a6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
