import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { Building2, Users, Eye, PhoneCall, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const stats = useLiveQuery(async () => {
    const properties = await db.properties.where('status').equals('available').count();
    const customers = await db.customers.count();
    const events = await db.events.toArray();
    return { properties, customers, events };
  }, []) || { properties: 0, customers: 0, events: [] };

  // محاسبه نمودار بر اساس روزهای هفته (۷ روز اخیر)
  const days = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];
  const chartData = days.map(day => {
    // در یک سناریوی واقعی، باید تاریخ دقیق روز رو چک کنیم. برای سادگی فعلاً ساختار رو نگه می‌داریم
    const count = stats.events.filter(e => {
      const eventDay = new Date(e.date).getDay();
      return days[eventDay] === day;
    }).length;
    return { name: day, events: count };
  });

  return (
    <div className="space-y-4 pb-20">
      <header className="pt-2">
        <h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">داشبورد</h1>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <div className="card p-4 flex items-center gap-3">
          <div className="bg-primary/20 p-3 rounded-xl text-primary"><Building2 className="w-6 h-6" /></div>
          <div>
            <p className="text-xs text-muted">فایل‌ها</p>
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
      </div>

      <div className="card p-4">
        <h2 className="font-bold text-teal-50 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" /> فعالیت‌های هفته (رویدادها)
        </h2>
        <div className="h-48 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#17222a', borderColor: '#1e2a35', borderRadius: '8px' }}
                itemStyle={{ color: '#2dd4bf' }}
              />
              <Bar dataKey="events" fill="#14b8a6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
