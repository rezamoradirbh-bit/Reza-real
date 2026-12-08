import { Customer } from '../../db/database';
import { Phone, MessageSquare, Trash2, Calendar } from 'lucide-react';

interface Props {
  customer: Customer;
  onClick: () => void;
  onAction: (action: 'call' | 'sms' | 'event' | 'delete') => void;
}

export default function CustomerCard({ customer, onClick, onAction }: Props) {
  // رنگ کارت بر اساس پیگیری
  let borderColor = 'border-success';
  let badgeColor = 'bg-success/20 text-success';
  let badgeText = 'متوسط';
  
  if (customer.followUp === 'high') {
    borderColor = 'border-gold';
    badgeColor = 'bg-gold/20 text-gold';
    badgeText = 'زیاد';
  } else if (customer.followUp === 'low') {
    borderColor = 'border-danger';
    badgeColor = 'bg-danger/20 text-danger';
    badgeText = 'کم';
  }

  return (
    <div className={`card p-3 mb-3 border-r-4 ${borderColor} cursor-pointer`}>
      <div onClick={onClick} className="flex justify-between items-start mb-2">
        <div>
          <h3 className="font-bold text-teal-50">{customer.name}</h3>
          <p className="text-xs text-muted dir-ltr text-right mt-1">{customer.phone}</p>
        </div>
        <span className={`text-[10px] px-2 py-1 rounded-md font-bold ${badgeColor}`}>پیگیری {badgeText}</span>
      </div>
      
      <div onClick={onClick} className="grid grid-cols-2 gap-2 text-xs text-muted mb-3">
        <div>محدوده: <span className="text-teal-50">{customer.area || '-'}</span></div>
        <div>بودجه: <span className="text-teal-50">{(customer.budget / 1000000000).toLocaleString('fa-IR')} میلیارد</span></div>
        <div>متراژ: <span className="text-teal-50">{customer.size}</span></div>
        <div>خواب: <span className="text-teal-50">{customer.bedrooms}</span></div>
      </div>

      {/* دکمه‌های عملیات */}
      <div className="flex justify-between items-center border-t border-border pt-2">
        <div className="flex gap-2">
          <button onClick={(e) => { e.stopPropagation(); onAction('call'); }} className="p-1.5 bg-surface-2 rounded-lg text-primary"><Phone className="w-4 h-4" /></button>
          <button onClick={(e) => { e.stopPropagation(); onAction('sms'); }} className="p-1.5 bg-surface-2 rounded-lg text-teal-50"><MessageSquare className="w-4 h-4" /></button>
          <button onClick={(e) => { e.stopPropagation(); onAction('event'); }} className="p-1.5 bg-surface-2 rounded-lg text-warning"><Calendar className="w-4 h-4" /></button>
        </div>
        <button onClick={(e) => { e.stopPropagation(); onAction('delete'); }} className="p-1.5 bg-danger/10 rounded-lg text-danger"><Trash2 className="w-4 h-4" /></button>
      </div>
    </div>
  );
}
