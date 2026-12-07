import { Property } from '../../db/database';
import { calculateEstimatedPrice, formatPrice, defaultCalcSettings } from '../../utils/calculator';
import { MapPin } from 'lucide-react';

interface Props {
  property: Property;
  onClick: () => void;
}

export default function PropertyCard({ property, onClick }: Props) {
  // چون کارت‌ها کوچک هستند، از تنظیمات پیش‌فرض استفاده می‌کنیم تا سریع لود شوند. (برای دقت بیشتر باید از useCalcSettings استفاده کرد)
  const estimated = calculateEstimatedPrice(property, defaultCalcSettings);
  
  let ribbonColor = 'border-t-success border-r-success'; 
  if (property.price <= estimated * 0.9) ribbonColor = 'border-t-gold border-r-gold';
  else if (property.price > estimated * 1.1) ribbonColor = 'border-t-danger border-r-danger';

  const bgRibbon = ribbonColor.includes('gold') ? '#d4af37' : ribbonColor.includes('success') ? '#10b981' : '#ef4444';

  return (
    <div onClick={onClick} className="relative aspect-[3/4] bg-surface overflow-hidden flex flex-col cursor-pointer">
      
      {/* روبان رنگی */}
      <div className="absolute top-0 right-0 z-20 w-0 h-0 border-t-[25px] border-r-[25px] border-t-transparent border-r-transparent" style={{ borderTopColor: 'transparent', borderRightColor: bgRibbon }}>
        <span className="absolute top-[-22px] right-[-22px] rotate-45 text-white text-[7px] font-bold z-30 whitespace-nowrap">قیمت</span>
      </div>

      {/* گالری عکس/ویدیو داخل کارت */}
      <div className="flex-1 overflow-x-auto snap-x snap-mandatory flex hide-scrollbar">
        {property.photos && property.photos.length > 0 ? (
          property.photos.map((media, idx) => (
            <div key={idx} className="w-full h-full flex-shrink-0 snap-center relative bg-black">
              {media.startsWith('data:video') ? (
                <video src={media} autoPlay muted loop playsInline className="w-full h-full object-cover" />
              ) : (
                <img src={media} alt="ملک" className="w-full h-full object-cover" />
              )}
            </div>
          ))
        ) : (
          <div className="w-full h-full bg-surface-2 flex items-center justify-center text-muted text-[10px]">بدون عکس</div>
        )}
      </div>

      {/* اطلاعات */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent pointer-events-none flex flex-col justify-end p-1.5">
        <span className="text-primary font-bold text-[11px] mb-1">{formatPrice(property.price)}</span>
        <span className="text-white text-[9px] font-medium">{property.area} متر • {property.bedrooms} خواب</span>
        <span className="text-gray-400 text-[8px] flex items-center gap-0.5 mt-0.5">
          <MapPin className="w-2.5 h-2.5" /> {property.location.replace('-', ' ')}
        </span>
      </div>
    </div>
  );
}
