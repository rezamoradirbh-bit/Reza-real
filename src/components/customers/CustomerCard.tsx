import { Customer } from '../../db/database';
import { Phone } from 'lucide-react';

interface Props {
  customer: Customer;
  onClick: () => void;
}

export default function CustomerCard({ customer, onClick }: Props) {
  let colorClass = 'border-success shadow-[0_0_10px_rgba(16,185,129,0.15)]'; // سبز (متوسط)
  if (customer.followUp === 'high') colorClass = 'border-gold shadow-[0_0_10px_rgba(212,175,55,0.15)]'; // طلایی (زیاد)
  if (customer.followUp === 'low') colorClass = 'border-danger shadow-[0_0_10px_rgba(239,68,68,0.15)]'; // قرمز (کم)

  return (
    <div onClick={onClick} className={`card p-3 mb-3 border-l-4 ${colorClass} cursor-pointer active:scale-[0.98] transition-transform`}>
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-bold text-teal-50">{customer.name}</h3>
        <div className="flex items-center gap-1 text-xs text-muted dir-ltr">
          <span>{customer.phone}</span>
          <Phone className="w-3 h-3 text-primary" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs text-muted mb-2">
        <div>محدوده: <span className="text-teal-50">{customer.area || 'نامشخص'}</span></div>
        <div>متراژ: <span className="text-teal-50">{customer.size} متر</span></div>
        <div>خواب: <span className="text-teal-50">{customer.bedrooms}</span></div>
        <div>بودجه: <span className="text-teal-50">{(customer.budget / 1000000000).toLocaleString('fa-IR')} میلیارد</span></div>
      </div>
      <div className="flex gap-2 mt-2 pt-2 border-t border-border/50">
        <span className="text-[10px] bg-surface-2 px-2 py-1 rounded-md text-primary">
          مرحله: {customer.stage === 'new' ? 'جدید' : customer.stage === 'reviewing' ? 'بررسی' : customer.stage === 'visited' ? 'بازدید کرده' : customer.stage === 'negotiating' ? 'مذاکره' : 'دیگر'}
        </span>
      </div>
    </div>
  );
}
