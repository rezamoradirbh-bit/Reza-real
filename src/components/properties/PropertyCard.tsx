import { Property } from '../../db/database';
import { calculateEstimatedPrice } from '../../utils/calculator';
import { useCalcSettings } from '../../hooks/useCalcSettings';
import { MapPin } from 'lucide-react';

interface Props {
  property: Property;
  onClick: () => void;
}

export default function PropertyCard({ property, onClick }: Props) {
  const calcSettings = useCalcSettings();
  const estimated = calculateEstimatedPrice(property, calcSettings);
  
  // تعیین رنگ روبان (قیمت)
  let ribbonColor = 'bg-success'; // سبز
  if (property.price <= estimated * 0.9) ribbonColor = 'bg-gold'; // طلایی
  else if (property.price > estimated * 1.1) ribbonColor = 'bg-danger'; // قرمز

  // رنگ‌بندی اختصاصی برای ۷ لوکیشن
  const locationColors: Record<string, string> = {
    'bahar-shomali': 'bg-blue-500',
    'bahar-jonoubi': 'bg-purple-500',
    'sazman-jonoub': 'bg-orange-500',
    'sazman-markaz': 'bg-pink-500',
    'sazman-shomali': 'bg-teal-500',
    'jonoob-ferdos': 'bg-indigo-500',
    'shomal-ferdos': 'bg-cyan-500',
  };
  const locColor = locationColors[property.location] || 'bg-gray-500';

  return (
    <div onClick={onClick} className="relative aspect-[3/4] bg-surface overflow-hidden flex flex-col cursor-pointer border border-border/50">
      
      {/* روبان باریک پررنگ */}
      <div className={`absolute top-0 left-0 w-full h-1.5 z-20 ${ribbonColor}`}></div>

      {/* گالری عکس/ویدیو */}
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

      {/* اطلاعات پایین کارت */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none flex flex-col justify-end p-2 pb-3">
        <span className="text-white text-[10px] font-bold">{property.area} متر • {property.bedrooms} خواب</span>
        <span className="text-gray-300 text-[8px] flex items-center gap-1 mt-0.5">
          <span className={`w-2 h-2 rounded-full ${locColor}`}></span>
          {property.location.replace('-', ' ')}
        </span>
      </div>
    </div>
  );
}
