import { useState, useEffect } from 'react';
import { Customer, db } from '../../db/database';
import { isPropertyMatchingCustomer } from '../../utils/matcher';
import { formatPrice } from '../../utils/calculator';
import { useLiveQuery } from 'dexie-react-hooks';
import { X, Phone, MessageSquare, Edit, Home, Eye, Clock, Calendar } from 'lucide-react';
import VisitForm from '../visits/VisitForm';
import CallForm from '../visits/CallForm';
import EventForm from '../calendar/EventForm';

interface Props {
  customer: Customer;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function CustomerDetails({ customer, onClose, onEdit, onDelete }: Props) {
  const [modal, setModal] = useState<'visit' | 'call' | 'event' | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | 'matching' | 'history'>('info');

  // حل مشکل دکمه برگشت گوشی
  useEffect(() => {
    window.history.pushState({ modal: true }, '');
    const handlePopState = () => onClose();
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [onClose]);

  // دریافت داده‌ها
  const matchingProperties = useLiveQuery(async () => {
    const props = await db.properties.where('status').equals('available').toArray();
    return props.filter(p => isPropertyMatchingCustomer(p, customer));
  }, [customer.id]) || [];

  const visits = useLiveQuery(() => db.visits.where('customerId').equals(customer.id!).reverse().sortBy('date'), [customer.id]) || [];
  const calls = useLiveQuery(() => db.calls.where('customerId').equals(customer.id!).reverse().sortBy('date'), [customer.id]) || [];

  return (
    <div className="fixed inset-0 z-50 bg-bg overflow-y-auto pb-24">
      <div className="sticky top-0 bg-bg/95 backdrop-blur-md z-10 flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-bold text-lg">پروفایل مشتری</h2>
        <button onClick={onClose} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>

      <div className="p-4 space-y-4">
        {/* هدر مشتری */}
        <div className="card p-4 text-center">
          <div className="w-16 h-16 bg-primary/20 text-primary rounded-full flex items-center justify-center mx-auto mb-3 text-2xl font-bold">
            {customer.name.charAt(0)}
          </div>
          <h2 className="text-xl font-bold text-teal-50">{customer.name}</h2>
          <p className="text-muted dir-ltr mt-1">{customer.phone}</p>
          
          <div className="grid grid-cols-4 gap-2 mt-4">
            <a href={`tel:${customer.phone}`} className="btn-primary flex flex-col items-center justify-center py-2 text-[10px] gap-1"><Phone className="w-4 h-4"/> تماس</a>
            <a href={`sms:${customer.phone}`} className="btn-ghost flex flex-col items-center justify-center py-2 text-[10px] gap-1"><MessageSquare className="w-4 h-4"/> پیامک</a>
            <button onClick={() => setModal('event')} className="btn-ghost flex flex-col items-center justify-center py-2 text-[10px] gap-1"><Calendar className="w-4 h-4"/> اعلان</button>
            <button onClick={onEdit} className="btn-ghost flex flex-col items-center justify-center py-2 text-[10px] gap-1"><Edit className="w-4 h-4"/> ویرایش</button>
          </div>
        </div>

        {/* تب‌ها */}
        <div className="flex bg-surface-2 rounded-xl p-1">
          {[
            { id: 'info', label: 'مشخصات' },
            { id: 'matching', label: `منطبق (${matchingProperties.length})` },
            { id: 'history', label: 'تاریخچه' }
          ].map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id as any)} className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${activeTab === t.id ? 'bg-primary text-white shadow-glow-sm' : 'text-muted'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* محتوای تب‌ها */}
        {activeTab === 'info' && (
          <div className="card p-4">
            <div className="grid grid-cols-2 gap-3 text-sm mb-3">
              <div><span className="text-muted text-xs block">محدوده</span>{customer.area || 'نامشخص'}</div>
              <div><span className="text-muted text-xs block">متراژ</span>{customer.size} متر</div>
              <div><span className="text-muted text-xs block">خواب</span>{customer.bedrooms} خواب</div>
              <div><span className="text-muted text-xs block">بودجه</span>{formatPrice(customer.budget)}</div>
            </div>
            {customer.description && (
              <div className="bg-surface-2 p-3 rounded-lg text-sm text-muted mt-2">{customer.description}</div>
            )}
            <div className="mt-4 pt-3 border-t border-border flex gap-2">
              <button onClick={() => setModal('visit')} className="flex-1 bg-primary/20 text-primary py-2 rounded-lg text-xs flex items-center justify-center gap-1"><Eye className="w-4 h-4"/> ثبت بازدید</button>
              <button onClick={() => setModal('call')} className="flex-1 bg-surface-2 text-teal-50 py-2 rounded-lg text-xs flex items-center justify-center gap-1"><Phone className="w-4 h-4"/> ثبت تماس</button>
            </div>
          </div>
        )}

        {activeTab === 'matching' && (
          <div className="card p-4 border border-primary/30 bg-primary/5">
            <h3 className="font-bold text-primary mb-3 flex items-center gap-2"><Home className="w-5 h-5" /> فایل‌های منطبق</h3>
            {matchingProperties.length > 0 ? (
              <div className="space-y-2">
                {matchingProperties.map(p => (
                  <div key={p.id} className="flex justify-between items-center bg-surface-2 p-2 rounded-lg">
                    <div>
                      <div className="text-sm font-bold text-teal-50">{p.area} متر • {p.bedrooms} خواب</div>
                      <div className="text-xs text-muted mt-0.5">{p.address}</div>
                    </div>
                    <div className="text-primary text-xs font-bold">{formatPrice(p.price)}</div>
                  </div>
                ))}
              </div>
            ) : <p className="text-xs text-muted">فایل منطبق یافت نشد.</p>}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-3">
            <div className="card p-4">
              <h3 className="font-bold text-primary mb-2 flex items-center gap-2"><Eye className="w-4 h-4" /> بازدیدها</h3>
              {visits.length > 0 ? visits.map(v => (
                <div key={v.id} className="text-sm border-b border-border/50 py-2">
                  <div className="flex justify-between"><span className="text-teal-50">{v.result === 'interested' ? 'علاقه‌مند' : 'نپسندید'}</span> <span className="text-xs text-muted">{new Date(v.date).toLocaleDateString('fa-IR')}</span></div>
                  {v.note && <p className="text-xs text-muted mt-1">{v.note}</p>}
                </div>
              )) : <p className="text-xs text-muted">بازدیدی ثبت نشده.</p>}
            </div>
            <div className="card p-4">
              <h3 className="font-bold text-primary mb-2 flex items-center gap-2"><Phone className="w-4 h-4" /> تماس‌ها</h3>
              {calls.length > 0 ? calls.map(c => (
                <div key={c.id} className="text-sm border-b border-border/50 py-2">
                  <div className="flex justify-between"><span className="text-teal-50">{c.result === 'answered' ? 'پاسخ داد' : 'پاسخ نداد'}</span> <span className="text-xs text-muted">{new Date(c.date).toLocaleDateString('fa-IR')}</span></div>
                  {c.note && <p className="text-xs text-muted mt-1">{c.note}</p>}
                </div>
              )) : <p className="text-xs text-muted">تماسی ثبت نشده.</p>}
            </div>
          </div>
        )}

        <button onClick={onDelete} className="w-full bg-danger/10 text-danger py-3 rounded-xl text-sm font-bold">حذف کامل مشتری</button>
      </div>

      {/* مودال‌ها */}
      {modal === 'visit' && <VisitForm customerId={customer.id!} onClose={() => setModal(null)} />}
      {modal === 'call' && <CallForm customerId={customer.id!} onClose={() => setModal(null)} />}
      {modal === 'event' && <EventForm defaultTitle={`پیگیری مشتری ${customer.name}`} linkedId={customer.id} linkedType="customer" onClose={() => setModal(null)} />}
    </div>
  );
}
