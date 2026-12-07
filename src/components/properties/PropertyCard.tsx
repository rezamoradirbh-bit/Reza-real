import { Property } from '../../db/database';
import { calculateEstimatedPrice, getCardColor, formatPrice } from '../../utils/calculator';

interface Props {
  property: Property;
  onClick: () => void;
}

export default function PropertyCard({ property, onClick }: Props) {
  const estimated = calculateEstimatedPrice(property);
  // رنگ حاشیه بسیار نازک می‌شود تا شبیه اینستاگرام شود
  const colorClass = getCardColor(property.price, estimated).replace('border-2', 'border-[1px]');

  return (
    <div onClick={onClick} className={`relative aspect-square cursor-pointer overflow-hidden ${colorClass}`}>
      {property.photos && property.photos.length > 0 ? (
        <img src={property.photos[0]} alt="ملک" className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full bg-surface-2 flex items-center justify-center text-muted text-[10px]">بدون عکس</div>
      )}
      
      {/* گرادیانت پایین برای خوانایی متن */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-1.5">
        <span className="text-white font-bold text-[10px] truncate">{formatPrice(property.price)}</span>
        <div className="flex justify-between text-[8px] text-gray-300">
          <span>{property.area} متر</span>
          <span>{property.bedrooms} خواب</span>
        </div>
      </div>
    </div>
  );
}
