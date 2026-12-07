import { useState } from 'react';
import { Property, db } from '../../db/database';
import { calculateEstimatedPrice, formatPrice } from '../../utils/calculator';
import { isPropertyMatchingCustomer } from '../../utils/matcher';
import { useLiveQuery } from 'dexie-react-hooks';
import { useCalcSettings } from '../../hooks/useCalcSettings';
import EventForm from '../calendar/EventForm';
import { X, Phone, MessageSquare, Edit, Calendar, Calculator, Check, Users, Trash2, XCircle, CheckCircle } from 'lucide-react';

interface Props {
  property: Property;
  onClose: () => void;
  onEdit: () => void;
  onStatusChange: (id: number, status: Property['status']) => void;
}

export default function PropertyDetails({ property, onClose, onEdit, onStatusChange }: Props) {
  const calcSettings = useCalcSettings();
  const estimated = calculateEstimatedPrice(property, calcSettings);
  const diff = estimated ? ((property.price - estimated) / estimated) * 100 : 0;
  const [showEventForm, setShowEventForm] = useState(false);

  const matchingCustomers = useLiveQuery(async () => {
    const customers = await db.customers.toArray();
    return customers.filter(c => isPropertyMatchingCustomer(property, c));
  }, [property.id]) || [];

  const Row = ({ label, value }: { label: string, value: string | number | undefined }) => {
    if (!value) return null;
    return (
      <div className="flex justify-between border-b border-border/50 py-2">
        <span className="text-muted text-sm">{label}</span>
        <span className="text-sm font-medium text-teal-50 text-left">{value}</span>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-bg overflow-y-auto pb-24">
      <div className="sticky top-0 bg-bg/95 backdrop-blur-md z-10 flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-bold text-lg">جزئیات فایل</h2>
        <button onClick={onClose} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>

      {property.photos && property.photos.length > 0 ? (
        <div className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar">
          {property.photos.map((media, idx) => (
            <div key={idx} className="w-full h-64 flex-shrink-0 snap-center bg-black flex items-center justify-center">
              {media.startsWith('data:video') ? (
                <video src={media} controls playsInline className="w-full h-full object-contain" />
              ) : (
                <img src={media} className="w-full h-full object-cover" />
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="w-full h-48 bg-surface-2 flex items-center justify-center text-muted">بدون عکس</div>
      )}

      <div className="p-4 space-y-4">
        {/* قیمت و ماشین حساب */}
        <div className="card p-4 bg-surface-2 border border-primary/20">
          <div className="flex justify-between items-center mb-2">
            <span className="text-muted text-sm">قیمت مالک:</span>
            <span className="font-bold text-primary text-lg">{formatPrice(property.price)}</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-muted text-sm flex items-center gap-1"><Calculator className="w-4 h-4"/> پیشنهاد سیستم:</span>
            <span className="font-bold text-teal-200">{formatPrice(estimated)}</span>
          </div>
          <div className="flex justify-between items-center border-t border-border pt-2 mt-2">
            <span className="text-muted text-xs">اختلاف قیمت:</span>
            <span className={`font-bold text-sm ${diff < -10 ? 'text-gold' : diff > 10 ? 'text-danger' : 'text-success'}`}>
              {diff > 0 ? '+' : ''}{diff.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* تغییر وضعیت */}
        <div className="flex gap-2">
          <button onClick={() => onStatusChange(property.id!, 'lost')} className="flex-1 bg-warning/10 text-warning py-2 text-xs rounded-lg border border-warning/30 flex justify-center items-center gap-1"><XCircle className="w-4 h-4"/> منصرف</button>
          <button onClick={() => onStatusChange(property.id!, 'deleted')} className="flex-1 bg-danger/10 text-danger py-2 text-xs rounded-lg border border-danger/30 flex justify-center items-center gap-1"><Trash2 className="w-4 h-4"/> حذف</button>
          <button onClick={() => onStatusChange(property.id!, 'done')} className="flex-1 bg-success/10 text-success py-2 text-xs rounded-lg border border-success/30 flex justify-center items-center gap-1"><CheckCircle className="w-4 h-4"/> انجام شد</button>
        </div>

        {/* مشتریان منطبق */}
        <div className="card p-4 border border-primary/30 bg-primary/5">
          <h3 className="font-bold text-primary mb-3 flex items-center gap-2">
            <Users className="w-5 h-5" /> مشتریان منطبق ({matchingCustomers.length} نفر)
          </h3>
          {matchingCustomers.length > 0 ? (
            <div className="space-y-2">
              {matchingCustomers.map(c => (
                <div key={c.id} className="flex justify-between items-center bg-surface-2 p-2 rounded-lg">
                  <div>
                    <div className="text-sm font-bold text-teal-50">{c.name}</div>
                    <div className="text-xs text-muted dir-ltr text-right">{c.phone}</div>
                  </div>
                  <a href={`tel:${c.phone}`} className="p-2 bg-primary/20 text-primary rounded-full"><Phone className="w-4 h-4" /></a>
                </div>
              ))}
            </div>
          ) : <p className="text-xs text-muted">مشتری منطبق یافت نشد.</p>}
        </div>

        <div className="card p-4">
          <h3 className="font-bold text-primary mb-2 border-b border-border pb-1">اطلاعات کامل</h3>
          <Row label="مالک" value={property.ownerName} />
          <Row label="شماره تماس" value={property.ownerPhone} />
          <Row label="آدرس" value={property.address} />
          <Row label="متراژ" value={`${property.area} متر`} />
          <Row label="خواب" value={`${property.bedrooms} خواب`} />
          <Row label="توضیحات" value={property.description} />
        </div>

        <div className="flex gap-2 overflow-x-auto py-2">
          <a href={`tel:${property.ownerPhone}`} className="btn-primary flex-1 flex items-center justify-center gap-2 text-xs">
            <Phone className="w-4 h-4" /> تماس
          </a>
          <button onClick={onEdit} className="btn-ghost flex-1 flex items-center justify-center gap-2 text-xs">
            <Edit className="w-4 h-4" /> ویرایش
          </button>
          <button onClick={() => setShowEventForm(true)} className="btn-ghost flex-1 flex items-center justify-center gap-2 text-xs">
            <Calendar className="w-4 h-4" /> یادآور
          </button>
        </div>
      </div>

      {showEventForm && (
        <EventForm 
          defaultTitle={`پیگیری فایل ${property.area} متری`}
          linkedId={property.id} linkedType="property"
          onClose={() => setShowEventForm(false)} 
        />
      )}
    </div>
  );
}
