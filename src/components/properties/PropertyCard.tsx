import { Property } from '../../db/database';
import { calculateEstimatedPrice, getCardColor, formatPrice } from '../../utils/calculator';
import { MapPin } from 'lucide-react';

interface Props {
  property: Property;
  onClick: () => void;
}

export default function PropertyCard({ property, onClick }: Props) {
  const estimated = calculateEstimatedPrice(property);
  const colorClass = getCardColor(property.price, estimated);

  return (
    <div 
      onClick={onClick}
      className={`relative aspect-square rounded-xl overflow-hidden cursor-pointer border-2 transition-all active:scale-[0.95] ${colorClass}`}
    >
      {/* عکس */}
      {property.photos && property.photos.length > 0 ? (
        <img src={property.photos[0]} alt="ملک" className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full bg-surface-2 flex items-center justify-center text-muted text-xs">بدون عکس</div>
      )}

      {/* اطلاعات روی عکس */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-2">
        <span className="text-white font-bold text-xs truncate mb-1">
          {formatPrice(property.price)}
        </span>
        <div className="flex justify-between text-[9px] text-gray-300">
          <span>{property.area} متر</span>
          <span>{property.bedrooms} خواب</span>
        </div>
      </div>
    </div>
  );
}
