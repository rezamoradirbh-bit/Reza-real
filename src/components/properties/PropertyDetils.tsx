import { Property } from '../../db/database';
import { calculateEstimatedPrice, formatPrice } from '../../utils/calculator';
import { X, Phone, MessageSquare, Edit, Calendar, Share2, Calculator } from 'lucide-react';

interface Props {
  property: Property;
  onClose: () => void;
  onEdit: () => void;
}

export default function PropertyDetails({ property, onClose, onEdit }: Props) {
  const estimated = calculateEstimatedPrice(property);
  const diff = ((property.price - estimated) / estimated) * 100;

  return (
    <div className="fixed inset-0 z-50 bg-bg overflow-y-auto pb-24">
      {/* هدر و دکمه بستن */}
      <div className="sticky top-0 bg-bg/90 backdrop-blur-md z-10 flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-bold text-lg">جزئیات فایل</h2>
        <button onClick={onClose} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>

      {/* گالری عکس (ورق‌خور) */}
      {property.photos && property.photos.length > 0 ? (
        <div className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar" style={{ scrollSnapType: 'x mandatory' }}>
          {property.photos.map((photo, idx) => (
            <img key={idx} src={photo} className="w-full h-64 object-cover flex-shrink-0 snap-center" style={{ scrollSnapAlign: 'center' }} alt={`عکس ${idx}`} />
          ))}
        </div>
      ) : (
        <div className="w-full h-48 bg-surface-2 flex items-center justify-center text-muted">بدون عکس</div>
      )}

      <div className="p-4 space-y-4">
        {/* قیمت‌ها */}
        <div className="card p-4 bg-surface-2">
          <div className="flex justify-between items-center mb-2">
            <span className="text-muted text-sm">قیمت مالک:</span>
            <span className="font-bold text-primary text-lg">{formatPrice(property.price)}</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-muted text-sm">قیمت پیشنهادی سیستم (ماشین‌حساب):</span>
            <span className="font-bold text-teal-200">{formatPrice(estimated)}</span>
          </div>
          <div className="flex justify-between items-center border-t border-border pt-2 mt-2">
            <span className="text-muted text-xs flex items-center gap-1"><Calculator className="w-4 h-4"/> اختلاف قیمت:</span>
            <span className={`font-bold text-sm ${diff < -10 ? 'text-gold' : diff > 10 ? 'text-danger' : 'text-success'}`}>
              {diff > 0 ? '+' : ''}{diff.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* اطلاعات */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="card p-3"><span className="text-muted text-xs block">متراژ</span>{property.area} متر</div>
          <div className="card p-3"><span className="text-muted text-xs block">خواب</span>{property.bedrooms} خواب</div>
          <div className="card p-3"><span className="text-muted text-xs block">طبقه</span>{property.unitFloor} از {property.totalFloors}</div>
          <div className="card p-3"><span className="text-muted text-xs block">مالک</span>{property.ownerName}</div>
        </div>
        
        <div className="card p-4 text-sm">
          <p className="text-muted mb-1">آدرس:</p>
          <p>{property.address}</p>
        </div>

        {/* دکمه‌های عملیات */}
        <div className="flex gap-2 overflow-x-auto py-2">
          <a href={`tel:${property.ownerPhone}`} className="btn-primary flex-1 flex items-center justify-center gap-2 min-w-[100px]">
            <Phone className="w-4 h-4" /> تماس
          </a>
          <a href={`sms:${property.ownerPhone}`} className="btn-ghost flex-1 flex items-center justify-center gap-2 min-w-[100px]">
            <MessageSquare className="w-4 h-4" /> پیامک
          </a>
          <button onClick={onEdit} className="btn-ghost flex-1 flex items-center justify-center gap-2 min-w-[100px]">
            <Edit className="w-4 h-4" /> ویرایش
          </button>
          <button className="btn-ghost flex-1 flex items-center justify-center gap-2 min-w-[100px]">
            <Calendar className="w-4 h-4" /> اعلان
          </button>
        </div>
      </div>
    </div>
  );
}
