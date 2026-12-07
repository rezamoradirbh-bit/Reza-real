import { Property } from '../../db/database';
import { calculateEstimatedPrice, getCardColor } from '../../utils/calculator';
import { MapPin, BedDouble, Maximize, ChevronLeft } from 'lucide-react';

interface Props {
  property: Property;
  onClick: () => void;
}

export default function PropertyCard({ property, onClick }: Props) {
  const estimated = calculateEstimatedPrice(property);
  const colorClass = getCardColor(property.price, estimated);
  const priceInMillions = property.price / 1000000;

  return (
    <div 
      onClick={onClick}
      className={`card p-3 mb-4 cursor-pointer border-2 transition-all active:scale-[0.98] ${colorClass}`}
    >
      <div className="flex gap-3">
        {/* عکس */}
        <div className="w-24 h-24 rounded-xl bg-surface-2 overflow-hidden flex-shrink-0">
          {property.photos && property.photos.length > 0 ? (
            <img src={property.photos[0]} alt="ملک" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted text-xs">بدون عکس</div>
          )}
        </div>

        {/* اطلاعات */}
        <div className="flex-1 flex flex-col justify-between py-1">
          <div className="flex justify-between items-start">
            <h3 className="font-bold text-teal-50 text-sm truncate max-w-[150px]">{property.address}</h3>
            <ChevronLeft className="w-4 h-4 text-muted" />
          </div>
          
          <div className="flex items-center gap-3 text-xs text-muted mt-1">
            <span className="flex items-center gap-1"><Maximize className="w-3 h-3" /> {property.area} متر</span>
            <span className="flex items-center gap-1"><BedDouble className="w-3 h-3" /> {property.bedrooms} خواب</span>
          </div>

          <div className="flex justify-between items-end mt-2">
            <span className="text-[10px] text-muted flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {property.location.replace('-', ' ')}
            </span>
            <span className="font-bold text-primary text-sm">
              {priceInMillions.toLocaleString('fa-IR')} میلیون
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
