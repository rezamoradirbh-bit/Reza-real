import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { Building2, Users, Eye, PhoneCall, ShieldCheck, TrendingUp, Megaphone, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  // خواندن تمام دیتاها به صورت یکجا و زنده
  const dashboardData = useLiveQuery(async () => {
    const props = await db.properties.toArray();
    const custs = await db.customers.toArray();
    const visits = await db.visits.toArray();
    const calls = await db.calls.toArray();
    const events = await db.events.toArray();
    const ads = await db.ads.toArray();

    const availableProps = props.filter(p => p.status === 'available');
    const appraisedProps = props.filter(p => p.isAppraised === true);
    const activeAds = ads.filter(a => a.status === 'active');

    // هشدارها
    const now = Date.now();
    const fiveDays = 5 * 24 * 60 * 60 * 1000;
    const threeDays = 3 * 24 * 60 * 60 * 1000;
    const oldProps = availableProps.filter(p => (now - (p.lastActivityAt || p.createdAt)) > fiveDays);
    const oldCusts = custs.filter(c => (now - (c.lastContactAt || c.createdAt)) > threeDays);

    // --- محاسبه نمودار با تاریخ محلی (بدون خطای تایم‌زون) ---
    const chartData = [];
    const today = new Date();
    
    // تابعی که تاریخ رو دقیقاً به فرمت YYYY-MM-DD به وقت محلی در میاره
    const getLocalDateString = (date: Date | number) => {
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const todayStr = getLocalDateString(today);

    // ساخت ۷ روز اخیر
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = getLocalDateString(d);
      const dayName = new Intl.DateTimeFormat('fa-IR', { weekday: 'narrow' }).format(d);
      chartData.push({ dateStr, name: dayName, 'فعالیت': 0 });
    }

    // تابع اضافه کردن به نمودار
    const addToChart = (timestamp: number) => {
      const dateStr = getLocalDateString(timestamp);
      const dayObj = chartData.find(c => c.dateStr === dateStr);
      if (dayObj) dayObj['فعالیت'] += 1;
    };

    visits.forEach(v => addToChart(v.date));
    calls.forEach(c => addToChart(c.date));
    events.forEach(e => addToChart(e.date));

    return {
      stats: {
        properties: availableProps.length,
        customers: custs.length,
        visits: visits.length,
        calls: calls.length,
        eventsCount: events.length,
        appraised: appraisedProps.length,
        ads: activeAds.length
      },
      followUps: { oldProps, oldCusts },
      chartData
    };
  }); // <--- بدون وابستگی، همیشه زنده آپدیت میشه

  const stats = dashboardData?.stats || { properties: 0, customers: 0, visits: 0, calls: 0, eventsCount: 0, appraised: 0, ads: 0 };
  const followUps = dashboardData?.followUps || { oldProps: [], oldCusts: [] };
  const chartData = dashboardData?.chartData || [];

  return (
    <div className="space-y-4 pb-20">
      <header className="pt-2">
        <h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">داشبورد</h1>
        <p className="text-muted text-sm mt-1">خلاصه عملکرد شما</p>
      </header>

      {(followUps.oldProps.length > 0 || followUps.oldCusts.length > 0) && (
        <div className="card p-4 border border-danger/30 bg-danger/5 mb-2">
          <h2 className="font-bold text-danger mb-3 flex items-center gap-2"><AlertCircle className="w-5 h-5" /> نیاز به پیگیری فوری</h2>
          <div className="space-y-2">
            {followUps.oldProps.slice(0, 2).map(p => (
              <div key={p.id} className="flex justify-between items-center bg-surface-2 p-2 rounded-lg text-xs">
                <span className="text-teal-50">فایل {p.ownerName} ({p.area} متر)</span>
                <span className="text-danger font-bold">+۵ روز</span>
              </div>
            ))}
            {followUps.oldCusts.slice(0, 2).map(c => (
              <div key={c.id} className="flex justify-between items-center bg-surface-2 p-2 rounded-lg text-xs">
                <span className="text-teal-50">مشتری {c.name}</span>
                <span className="text-warning font-bold">+۳ روز</span>
              </div>
            ))}
          </div>
        </div>
      )}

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

      <div className="grid grid-cols-3 gap-2">
        <div className="card p-2 flex flex-col items-center justify-center text-center gap-1">
          <ShieldCheck className="w-5 h-5 text-gold" />
          <div><p className="text-[10px] text-muted">کارشناسی</p><p className="text-sm font-bold">{stats.appraised}</p></div>
        </div>
        <div className="card p-2 flex flex-col items-center justify-center text-center gap-1">
          <Megaphone className="w-5 h-5 text-purple-400" />
          <div><p className="text-[10px] text-muted">آگهی فعال</p><p className="text-sm font-bold">{stats.ads}</p></div>
        </div>
        <div className="card p-2 flex flex-col items-center justify-center text-center gap-1">
          <TrendingUp className="w-5 h-5 text-primary" />
          <div><p className="text-[10px] text-muted">کل فعالیت</p><p className="text-sm font-bold">{stats.eventsCount + stats.visits + stats.calls}</p></div>
        </div>
      </div>

      <div className="card p-4 mt-2">
        <h2 className="font-bold text-teal-50 flex items-center gap-2 mb-4"><TrendingUp className="w-5 h-5 text-primary" /> مجموع فعالیت‌های ۷ روز اخیر</h2>
        <div className="h-48 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12, fontFamily: 'Vazirmatn' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#17222a', borderColor: '#1e2a35', borderRadius: '8px', fontFamily: 'Vazirmatn' }} itemStyle={{ color: '#2dd4bf' }} />
              <Bar dataKey="فعالیت" fill="#14b8a6" radius={[4, 4, 0, 0]} barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
