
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

  // رنگ روبان قیمت
  let ribbonColor = 'bg-success';
  if (property.price <= estimated * 0.9) ribbonColor = 'bg-gold';
  else if (property.price > estimated * 1.1) ribbonColor = 'bg-danger';

  // رنگ نوشته نام محله‌ها
  const locationBorders: Record<string, string> = {
    'bahar-shomali': 'text-blue-400',
    'bahar-jonoubi': 'text-purple-400',
    'sazman-jonoub': 'text-orange-400',
    'sazman-markaz': 'text-pink-400',
    'sazman-shomali': 'text-teal-400',
    'jonoob-ferdos': 'text-indigo-400',
    'shomal-ferdos': 'text-cyan-400',
  };

  const borderColor = locationBorders[property.location] || 'text-gray-300';

  // نمایش قیمت با حرف م به جای میلیارد
  const displayPrice = formatPrice(property.price)
    .replace(/میلیارد/g, 'م')
    .replace(/تومان/g, '')
    .trim();

  return (
    <div
      onClick={onClick}
      className="relative aspect-[3/4] bg-surface overflow-hidden flex flex-col cursor-pointer border-2 border-border rounded-lg"
    >

      {/* روبان مورب گوشه کارت */}
      <div
      className={`absolute top-3 -right-8 z-20 w-28 h-3 rotate-45 shadow-md ${ribbonColor}`}
  />

      {/* مهر کارشناسی */}
      {property.isAppraised && (
        <div className="absolute top-2 left-2 z-20 bg-black/60 backdrop-blur-sm px-1.5 py-0.5 rounded text-[8px] text-success flex items-center gap-1 border border-success/30">
          <ShieldCheck className="w-3 h-3" /> کارشناسی
        </div>
      )}

      {/* گالری تصاویر و ویدیو */}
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
          <div className="w-full h-full bg-surface-2 flex items-center justify-center text-muted text-[10px]">
            بدون عکس
          </div>
        )}
      </div>

      {/* اطلاعات ملک */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent pointer-events-none flex flex-col justify-end p-2 pb-3">

        {/* قیمت */}
        <span className="text-yellow-300 font-black text-[15px] text-left drop-shadow-lg mb-0.5">
          {displayPrice}
       </span>

        {/* متراژ و خواب */}
        <span className="text-white text-[9px] font-medium">
          {property.area} متر • {property.bedrooms} خواب
        </span>

        {/* نام محله با رنگ اختصاصی */}
        <span className={`text-[8px] font-bold flex items-center gap-1 mt-0.5 truncate ${borderColor}`}>
          <MapPin className="w-2.5 h-2.5 flex-shrink-0" />
          {property.location.replace('-', ' ')}
        </span>
      </div>
    </div>
  );
}
