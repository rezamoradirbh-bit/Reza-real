import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Calendar, Building2, Users, Settings as S } from 'lucide-react';

const items = [
  { to: '/', icon: LayoutDashboard, label: 'داشبورد' },
  { to: '/calendar', icon: Calendar, label: 'تقویم' },
  { to: '/properties', icon: Building2, label: 'فایل‌ها' },
  { to: '/customers', icon: Users, label: 'مشتری‌ها' },
  { to: '/settings', icon: S, label: 'تنظیمات' }
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-lg border-t border-border"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="grid grid-cols-5 h-16">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 transition-colors ${
                isActive ? 'text-primary' : 'text-muted'
              }`
            }>
            {({ isActive }) => (
              <>
                <Icon className={`w-5 h-5 ${isActive ? 'drop-shadow-[0_0_6px_rgba(20,184,166,0.6)]' : ''}`} />
                <span className="text-[10px]">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
