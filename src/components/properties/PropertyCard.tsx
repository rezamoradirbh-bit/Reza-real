import { Property } from '../../db/database';
import { calculateEstimatedPrice, formatPrice } from '../../utils/calculator';
import { useCalcSettings } from '../../hooks/useCalcSettings';
import { MapPin, ShieldCheck } from 'lucide-react';

interface Props {
  property: Property;
  onClick: () => void;
}

export default function PropertyCard({ property, onClick }: Props) {
  const calcSettings = useCalcSettings();
  const estimated = calculateEstimatedPrice(property, calcSettings);
  
  // ۱. تعیین رنگ روبان قیمت
  let ribbonColor = 'border-r-success'; 
  if (property.price <= estimated * 0.9) ribbonColor = 'border-r-gold'; 
  else if (property.price > estimated * 1.1) ribbonColor = 'border-r-danger'; 

  // ۳. رنگ‌بندی حاشیه کل کارت بر اساس لوکیشن
  const locationBorders: Record<string, string> = {
    'bahar-shomali': 'border-blue-500/40',
    'bahar-jonoubi': 'border-purple-500/40',
    'sazman-jonoub': 'border-orange-500/40',
    'sazman-markaz': 'border-pink-500/40',
    'sazman-shomali': 'border-teal-500/40',
    'jonoob-ferdos': 'border-indigo-500/40',
    'shomal-ferdos': 'border-cyan-500/40',
  };
  const borderColor = locationBorders[property.location] || 'border-border';

  return (
    <div onClick={onClick} className={`relative aspect-[3/4] bg-surface overflow-hidden flex flex-col cursor-pointer border-2 ${borderColor} rounded-lg`}>
      
      {/* ۱. روبان قیمت در گوشه */}
      <div className={`absolute top-0 right-0 z-20 w-0 h-0 border-t-[35px] border-r-[35px] border-t-transparent ${ribbonColor}`}>
        <span className="absolute top-[-30px] right-[-32px] rotate-45 text-white text-[9px] font-bold whitespace-nowrap drop-shadow-md">
          {property.price <= estimated * 0.9 ? 'ارزان' : property.price > estimated * 1.1 ? 'گران' : 'مناسب'}
        </span>
      </div>

      {/* ۷. مهر کارشناسی */}
      {property.isAppraised && (
        <div className="absolute top-2 left-2 z-20 bg-black/60 backdrop-blur-sm px-1.5 py-0.5 rounded text-[8px] text-success flex items-center gap-1 border border-success/30">
          <ShieldCheck className="w-3 h-3" /> کارشناسی
        </div>
      )}

      {/* گالری */}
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

      {/* ۸. اطلاعات (قیمت برگشت) */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent pointer-events-none flex flex-col justify-end p-2 pb-3">
        <span className="text-primary font-extrabold text-[11px] drop-shadow-md mb-0.5">{formatPrice(property.price)}</span>
        <span className="text-white text-[9px] font-medium">{property.area} متر • {property.bedrooms} خواب</span>
        <span className="text-gray-300 text-[8px] flex items-center gap-1 mt-0.5 truncate">
          <MapPin className="w-2.5 h-2.5" /> {property.location.replace('-', ' ')}
        </span>
      </div>
    </div>
  );
}
