import { Property } from '../../db/database';
import { calculateEstimatedPrice, formatPrice } from '../../utils/calculator';
import { X, Phone, MessageSquare, Edit, Calendar, Calculator, Check } from 'lucide-react';

interface Props {
  property: Property;
  onClose: () => void;
  onEdit: () => void;
}

export default function PropertyDetails({ property, onClose, onEdit }: Props) {
  const estimated = calculateEstimatedPrice(property);
  const diff = estimated ? ((property.price - estimated) / estimated) * 100 : 0;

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
      <div className="sticky top-0 bg-bg/90 backdrop-blur-md z-10 flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-bold text-lg">جزئیات فایل</h2>
        <button onClick={onClose} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>

      {/* گالری */}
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
        {/* بخش قیمت و ماشین حساب */}
        <div className="card p-4 bg-surface-2">
          <div className="flex justify-between items-center mb-2">
            <span className="text-muted text-sm">قیمت مالک:</span>
            <span className="font-bold text-primary text-lg">{formatPrice(property.price)}</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-muted text-sm flex items-center gap-1"><Calculator className="w-4 h-4"/> قیمت ماشین‌حساب:</span>
            <span className="font-bold text-teal-200">{formatPrice(estimated)}</span>
          </div>
          <div className="flex justify-between items-center border-t border-border pt-2 mt-2">
            <span className="text-muted text-xs">اختلاف قیمت:</span>
            <span className={`font-bold text-sm ${diff < -10 ? 'text-gold' : diff > 10 ? 'text-danger' : 'text-success'}`}>
              {diff > 0 ? '+' : ''}{diff.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* اطلاعات کامل */}
        <div className="card p-4">
          <h3 className="font-bold text-primary mb-2 border-b border-border pb-1">اطلاعات کامل</h3>
          <Row label="نوع فایل" value={property.fileType === 'personal' ? 'شخصی' : property.fileType === 'investor' ? 'سرمایه‌گذار' : property.fileType === 'colleague' ? 'همکار' : 'سازنده'} />
          <Row label="مالک" value={property.ownerName} />
          <Row label="شماره تماس" value={property.ownerPhone} />
          <Row label="لوکیشن" value={property.location.replace('-', ' ')} />
          <Row label="آدرس" value={property.address} />
          <Row label="متراژ" value={`${property.area} متر`} />
          <Row label="تعداد خواب" value={`${property.bedrooms} خواب`} />
          <Row label="سن بنا" value={property.isFirstKey ? 'کلید نخورده' : `${property.age} سال`} />
          <Row label="طبقه" value={`${property.unitFloor} از ${property.totalFloors} طبقه`} />
          <Row label="واحد در طبقه" value={property.unitsPerFloor} />
          <Row label="وضعیت سکونت" value={property.occupancy === 'owner' ? 'مالک' : property.occupancy === 'tenant' ? 'مستاجر' : 'تخلیه'} />
          
          {property.occupancy === 'tenant' && property.tenant && (
            <>
              <Row label="نام مستاجر" value={property.tenant.name} />
              <Row label="تلفن مستاجر" value={property.tenant.phone} />
              <Row label="تاریخ تخلیه" value={property.tenant.vacateDate} />
            </>
          )}

          <Row label="بازسازی" value={property.renovation === 'clean' ? 'تمیز' : property.renovation === 'done' ? 'شده' : 'نشده'} />
          <Row label="وضعیت لوکیشن" value={property.qualityLocation === 'good' ? 'خوب' : property.qualityLocation === 'bad' ? 'بد' : 'متوسط'} />
          <Row label="وضعیت نور" value={property.qualityLight === 'good' ? 'خوب' : property.qualityLight === 'bad' ? 'بد' : 'متوسط'} />
          <Row label="وضعیت نقشه" value={property.qualityMap === 'good' ? 'خوب' : property.qualityMap === 'bad' ? 'بد' : 'متوسط'} />
          <Row label="وضعیت مشاعات" value={property.qualityCommon === 'good' ? 'خوب' : property.qualityCommon === 'bad' ? 'بد' : 'متوسط'} />
          
          <div className="py-2">
            <span className="text-muted text-sm block mb-1">امکانات:</span>
            <div className="flex flex-wrap gap-2">
              {Object.entries(property.amenities || {}).map(([key, val]) => {
                if (!val) return null;
                const labels: any = { parking: 'پارکینگ', storage: 'انباری', elevator: 'آسانسور', balcony: 'بالکن', patio: 'پاسیو' };
                return <span key={key} className="bg-surface-2 px-2 py-1 rounded text-xs border border-border flex items-center gap-1"><Check className="w-3 h-3 text-success"/> {labels[key]}</span>
              })}
            </div>
          </div>
          
          <Row label="شرایط بازدید" value={property.visitConditions} />
          <Row label="توضیحات" value={property.description} />
        </div>

        {/* دکمه‌های عملیات */}
        <div className="flex gap-2 overflow-x-auto py-2">
          <a href={`tel:${property.ownerPhone}`} className="btn-primary flex-1 flex items-center justify-center gap-2 min-w-[80px] text-xs">
            <Phone className="w-4 h-4" /> تماس
          </a>
          <a href={`sms:${property.ownerPhone}`} className="btn-ghost flex-1 flex items-center justify-center gap-2 min-w-[80px] text-xs">
            <MessageSquare className="w-4 h-4" /> پیامک
          </a>
          <button onClick={onEdit} className="btn-ghost flex-1 flex items-center justify-center gap-2 min-w-[80px] text-xs">
            <Edit className="w-4 h-4" /> ویرایش
          </button>
          <button className="btn-ghost flex-1 flex items-center justify-center gap-2 min-w-[80px] text-xs">
            <Calendar className="w-4 h-4" /> اعلان
          </button>
        </div>
      </div>
    </div>
  );
}
