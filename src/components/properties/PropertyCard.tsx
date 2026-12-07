import { Property } from '../../db/database';
import { calculateEstimatedPrice, formatPrice } from '../../utils/calculator';
import { MapPin } from 'lucide-react';

interface Props {
  property: Property;
  onClick: () => void;
}

export default function PropertyCard({ property, onClick }: Props) {
  const estimated = calculateEstimatedPrice(property);
  
  // تعیین رنگ روبان بر اساس قیمت
  let ribbonColor = 'border-t-success border-r-success'; // سبز (محدوده)
  let statusText = 'مناسب';
  if (property.price <= estimated * 0.9) {
    ribbonColor = 'border-t-gold border-r-gold'; // طلایی (زیر قیمت)
    statusText = 'زیر قیمت';
  } else if (property.price > estimated * 1.1) {
    ribbonColor = 'border-t-danger border-r-danger'; // قرمز (بالای قیمت)
    statusText = 'بالای قیمت';
  }

  return (
    <div 
      onClick={onClick}
      className="relative aspect-[3/4] bg-surface rounded-xl overflow-hidden border border-border flex flex-col"
    >
      {/* روبان گوشه */}
      <div className={`absolute top-0 right-0 z-20 w-0 h-0 border-t-[35px] border-r-[35px] border-t-transparent border-r-transparent ${ribbonColor}`} 
           style={{ borderTopColor: 'transparent', borderRightColor: ribbonColor.includes('gold') ? '#d4af37' : ribbonColor.includes('success') ? '#10b981' : '#ef4444' }}>
        <span className="absolute top-[-30px] right-[-32px] rotate-45 text-white text-[8px] font-bold z-30 whitespace-nowrap">{statusText}</span>
      </div>

      {/* اسلایدر عکس/ویدیو داخل کارت */}
      <div className="flex-1 overflow-x-auto snap-x snap-mandatory flex hide-scrollbar">
        {property.photos && property.photos.length > 0 ? (
          property.photos.map((media, idx) => (
            <div key={idx} className="w-full h-full flex-shrink-0 snap-center relative">
              {media.startsWith('data:video') ? (
                <video src={media} autoPlay muted loop playsInline className="w-full h-full object-cover" />
              ) : (
                <img src={media} alt="ملک" className="w-full h-full object-cover" />
              )}
            </div>
          ))
        ) : (
          <div className="w-full h-full bg-surface-2 flex items-center justify-center text-muted text-xs">بدون عکس</div>
        )}
      </div>

      {/* اطلاعات روی عکس */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none flex flex-col justify-end p-2">
        <div className="flex justify-between items-end mb-1">
          <span className="text-primary font-extrabold text-sm shadow-black drop-shadow-md">
            {formatPrice(property.price)}
          </span>
        </div>
        <div className="flex flex-col text-white text-[10px] space-y-0.5">
          <span className="font-bold">{property.area} متر • {property.bedrooms} خواب</span>
          <span className="text-gray-300 flex items-center gap-1">
            <MapPin className="w-3 h-3" /> 
            {property.location.replace('-', ' ')}
          </span>
        </div>
      </div>
    </div>
  );
}
