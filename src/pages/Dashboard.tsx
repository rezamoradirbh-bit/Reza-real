import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { Building2, Users, Eye, PhoneCall, ShieldCheck, TrendingUp, Megaphone, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  // ۱. دریافت تمام داده‌ها به صورت یکجا برای آپدیت زنده
  const dashboardData = useLiveQuery(async () => {
    const props = await db.properties.toArray();
    const custs = await db.customers.toArray();
    const visits = await db.visits.toArray();
    const calls = await db.calls.toArray();
    const events = await db.events.toArray();
    const ads = await db.ads.where('status').equals('active').toArray();

    // آمار کلی
    const availableProps = props.filter(p => p.status === 'available');
    const appraisedProps = props.filter(p => p.isAppraised === true);

    // هشدارهای پیگیری
    const now = Date.now();
    const fiveDays = 5 * 24 * 60 * 60 * 1000;
    const threeDays = 3 * 24 * 60 * 60 * 1000;

    const oldProps = availableProps.filter(p => (now - (p.lastActivityAt || p.createdAt)) > fiveDays);
    const oldCusts = custs.filter(c => (now - (c.lastContactAt || c.createdAt)) > threeDays);

    // محاسبه نمودار ۷ روز اخیر (با فرمت تاریخ دقیق برای جلوگیری از خطای زمان)
    const last7Days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      // فرمت YYYY-M-D برای تطبیق دقیق
      const dateString = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
      const dayName = new Intl.DateTimeFormat('fa-IR', { weekday: 'narrow' }).format(d);
      last7Days.push({ dateString, name: dayName, value: 0 });
    }

    const getDateString = (timestamp: number) => {
      const d = new Date(timestamp);
      return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    };

    // جمع کردن فعالیت‌ها
    visits.forEach(v => {
      const day = last7Days.find(d => d.dateString === getDateString(v.date));
      if (day) day.value++;
    });
    calls.forEach(c => {
      const day = last7Days.find(d => d.dateString === getDateString(c.date));
      if (day) day.value++;
    });
    events.forEach(e => {
      const day = last7Days.find(d => d.dateString === getDateString(e.date));
      if (day) day.value++;
    });

    return {
      stats: { 
        properties: availableProps.length, 
        customers: custs.length, 
        visits: visits.length, 
        calls: calls.length, 
        eventsCount: events.length, 
        appraised: appraisedProps.length, 
        ads: ads.length 
      },
      followUps: { oldProps, oldCusts },
      chartData: last7Days
    };
  }, []); // تغییرات دیتابیس به صورت خودکار ردیابی می‌شوند

  // مقادیر پیش‌فرض تا زمانی که دیتا لود شود
  const stats = dashboardData?.stats || { properties: 0, customers: 0, visits: 0, calls: 0, eventsCount: 0, appraised: 0, ads: 0 };
  const followUps = dashboardData?.followUps || { oldProps: [], oldCusts: [] };
  const chartData = dashboardData?.chartData || [];

  return (
    <div className="space-y-4 pb-20">
      <header className="pt-2">
        <h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">داشبورد</h1>
        <p className="text-muted text-sm mt-1">خلاصه عملکرد شما</p>
      </header>

      {/* هشدارهای پیگیری */}
      {(followUps.oldProps.length > 0 || followUps.oldCusts.length > 0) && (
        <div className="card p-4 border border-danger/30 bg-danger/5 mb-2">
          <h2 className="font-bold text-danger mb-3 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" /> نیاز به پیگیری فوری
          </h2>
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

      {/* آمار کلی */}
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

      {/* نمودار */}
      <div className="card p-4 mt-2">
        <h2 className="font-bold text-teal-50 flex items-center gap-2 mb-4"><TrendingUp className="w-5 h-5 text-primary" /> مجموع فعالیت‌های ۷ روز اخیر</h2>
        <div className="h-48 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12, fontFamily: 'Vazirmatn' }} axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#17222a', borderColor: '#1e2a35', borderRadius: '8px', fontFamily: 'Vazirmatn' }} 
                itemStyle={{ color: '#2dd4bf' }} 
                formatter={(value) => [`${value} مورد`, 'فعالیت']} // تغییر نام در تولتیپ
              />
              <Bar dataKey="value" fill="#14b8a6" radius={[4, 4, 0, 0]} barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
