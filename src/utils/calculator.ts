import { Property, getSetting } from '../db/database';

export interface CalcSettings {
  basePrices: {
    'bahar-shomali': number;
    'bahar-jonoubi': number;
    'sazman-jonoub': number;
    'sazman-markaz': number;
    'sazman-shomali': number;
    'jonoob-ferdos': number;
    'shomal-ferdos': number;
  };
  percentages: {
    firstKeyDiscount: number;
    ageDiscount: number;
    renovDoneBonus: number;
    renovNotDonePenalty: number;
    qualityBad: number;
    qualityGood: number;
    missingAmenity: number;
    firstFloorPenalty: number;
  };
}

export const defaultCalcSettings: CalcSettings = {
  basePrices: {
    'bahar-shomali': 150000000,
    'bahar-jonoubi': 120000000,
    'sazman-jonoub': 100000000,
    'sazman-markaz': 110000000,
    'sazman-shomali': 130000000,
    'jonoob-ferdos': 140000000,
    'shomal-ferdos': 160000000,
  },
  percentages: {
    firstKeyDiscount: 5,
    ageDiscount: 1,
    renovDoneBonus: 10,
    renovNotDonePenalty: 5,
    qualityBad: 5,
    qualityGood: 5,
    missingAmenity: 3,
    firstFloorPenalty: 3
  }
};

export async function loadCalcSettings(): Promise<CalcSettings> {
  const saved = await getSetting<CalcSettings>('calc_settings', defaultCalcSettings);
  return { ...defaultCalcSettings, ...saved };
}

export function calculateEstimatedPrice(p: Partial<Property>, settings: CalcSettings = defaultCalcSettings): number {
  if (!p.location || !p.area) return 0;

  const basePricePerMeter = settings.basePrices[p.location as keyof typeof settings.basePrices] || 0;
  let basePrice = basePricePerMeter * p.area;
  
  let totalPercent = 0;

  if (p.isFirstKey) {
    // کلید نخورده
  } else {
    totalPercent -= settings.percentages.firstKeyDiscount;
    totalPercent -= (p.age || 0) * settings.percentages.ageDiscount;
  }

  if (p.renovation === 'done') totalPercent += settings.percentages.renovDoneBonus;
  if (p.renovation === 'not-done') totalPercent -= settings.percentages.renovNotDonePenalty;

  const qualities = [p.qualityLocation, p.qualityLight, p.qualityMap, p.qualityCommon];
  qualities.forEach(q => {
    if (q === 'bad') totalPercent -= settings.percentages.qualityBad;
    if (q === 'good') totalPercent += settings.percentages.qualityGood;
  });

  if (!p.amenities?.parking) totalPercent -= settings.percentages.missingAmenity;
  if (!p.amenities?.storage) totalPercent -= settings.percentages.missingAmenity;
  if (!p.amenities?.elevator) totalPercent -= settings.percentages.missingAmenity;
  if (!p.amenities?.balcony) totalPercent -= settings.percentages.missingAmenity;

  if (p.unitFloor === 1) totalPercent -= settings.percentages.firstFloorPenalty;

  const finalPrice = basePrice * (1 + (totalPercent / 100));
  return Math.round(finalPrice);
}

export function formatPrice(price: number): string {
  if (!price) return '۰';
  if (price >= 1000000000) return (price / 1000000000).toLocaleString('fa-IR') + ' میلیارد';
  if (price >= 1000000) return (price / 1000000).toLocaleString('fa-IR') + ' میلیون';
  return price.toLocaleString('fa-IR');
}
