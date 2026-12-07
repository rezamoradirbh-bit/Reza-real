import { Customer, db } from '../../db/database';
import { useLiveQuery } from 'dexie-react-hooks';
import { isPropertyMatchingCustomer } from '../../utils/matcher';
import { formatPrice } from '../../utils/calculator';
import { X, Phone, MessageSquare, Edit, Home } from 'lucide-react';

interface Props {
  customer: Customer;
  onClose: () => void;
  onEdit: () => void;
}

export default function CustomerDetails({ customer, onClose, onEdit }: Props) {
  const matchingProperties = useLiveQuery(async () => {
    const props = await db.properties.where('status').equals('available').toArray();
    return props.filter(p => isPropertyMatchingCustomer(p, customer));
  }, [customer.id]) || [];

  return (
    <div className="fixed inset-0 z-50 bg-bg overflow-y-auto pb-24">
      <div className="sticky top-0 bg-bg/90 backdrop-blur-md z-10 flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-bold text-lg">پروفایل مشتری</h2>
        <button onClick={onClose} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>

      <div className="p-4 space-y-4">
        <div className="card p-4 text-center">
          <div className="w-16 h-16 bg-primary/20 text-primary rounded-full flex items-center justify-center mx-auto mb-3 text-2xl font-bold">
            {customer.name.charAt(0)}
          </div>
          <h2 className="text-xl font-bold text-teal-50">{customer.name}</h2>
          <p className="text-muted dir-ltr mt-1">{customer.phone}</p>
          
          <div className="flex justify-center gap-2 mt-4">
            <a href={`tel:${customer.phone}`} className="btn-primary px-4 py-2 text-sm rounded-xl flex items-center gap-2"><Phone className="w-4 h-4"/> تماس</a>
            <a href={`sms:${customer.phone}`} className="btn-ghost px-4 py-2 text-sm rounded-xl flex items-center gap-2"><MessageSquare className="w-4 h-4"/> پیامک</a>
            <button onClick={onEdit} className="btn-ghost px-4 py-2 text-sm rounded-xl flex items-center gap-2"><Edit className="w-4 h-4"/> ویرایش</button>
          </div>
        </div>

        <div className="card p-4">
          <h3 className="font-bold text-primary mb-2 border-b border-border pb-1">مشخصات درخواستی</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-muted text-xs block">محدوده</span>{customer.area || 'نامشخص'}</div>
            <div><span className="text-muted text-xs block">متراژ</span>{customer.size} متر</div>
            <div><span className="text-muted text-xs block">خواب</span>{customer.bedrooms} خواب</div>
            <div><span className="text-muted text-xs block">بودجه</span>{formatPrice(customer.budget)}</div>
          </div>
          {customer.description && <p className="mt-3 text-sm text-muted bg-surface-2 p-2 rounded-lg">{customer.description}</p>}
        </div>

        <div className="card p-4 border border-primary/30 bg-primary/5">
          <h3 className="font-bold text-primary mb-3 flex items-center gap-2">
            <Home className="w-5 h-5" /> فایل‌های منطبق ({matchingProperties.length})
          </h3>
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
          ) : (
            <p className="text-xs text-muted">فایل منطبق یافت نشد.</p>
          )}
        </div>
      </div>
    </div>
  );
}
