import { Property } from '../db/database';

// تنظیمات پیش‌فرض (در فاز ۵ به تنظیمات وصل می‌شود)
export const defaultCalcSettings = {
  basePrices: {
    'bahar-shomali': 150000000, // قیمت هر متر (تومان)
    'bahar-jonoubi': 120000000,
    'sazman-jonoub': 100000000,
    'sazman-markaz': 110000000,
    'sazman-shomali': 130000000,
    'jonoob-ferdos': 140000000,
    'shomal-ferdos': 160000000,
  },
  percentages: {
    firstKeyDiscount: 5, // ۵ درصد کسر برای کلید خورده
    ageDiscount: 1,      // ۱ درصد کسر به ازای هر سال
    renovDoneBonus: 10,  // ۱۰ درصد پاداش بازسازی
    renovNotDonePenalty: 5, // ۵ درصد جریمه بازسازی نشده
    qualityBad: 5,       // ۵ درصد جریمه وضعیت بد
    qualityGood: 5,      // ۵ درصد پاداش وضعیت خوب
    missingAmenity: 3,   // ۳ درصد جریمه برای هر امکانات نبود
    firstFloorPenalty: 3 // ۳ درصد جریمه طبقه اول
  }
};

export function calculateEstimatedPrice(p: Partial<Property>): number {
  const s = defaultCalcSettings;
  if (!p.location || !p.area) return 0;

  const basePricePerMeter = s.basePrices[p.location] || 0;
  let basePrice = basePricePerMeter * p.area;
  
  let totalPercent = 0;

  // سن و کلید نخورده
  if (p.isFirstKey) {
    // کلید نخورده: قیمت پایه می‌مونه (هیچ کسری بابت سن نمی‌خوره)
  } else {
    totalPercent -= s.percentages.firstKeyDiscount;
    totalPercent -= (p.age || 0) * s.percentages.ageDiscount;
  }

  // بازسازی
  if (p.renovation === 'done') totalPercent += s.percentages.renovDoneBonus;
  if (p.renovation === 'not-done') totalPercent -= s.percentages.renovNotDonePenalty;

  // وضعیت‌ها (بد = کسر، خوب = پاداش)
  const qualities = [p.qualityLocation, p.qualityLight, p.qualityMap, p.qualityCommon];
  qualities.forEach(q => {
    if (q === 'bad') totalPercent -= s.percentages.qualityBad;
    if (q === 'good') totalPercent += s.percentages.qualityGood;
  });

  // امکانات (نبودش جریمه داره)
  if (!p.amenities?.parking) totalPercent -= s.percentages.missingAmenity;
  if (!p.amenities?.storage) totalPercent -= s.percentages.missingAmenity;
  if (!p.amenities?.elevator) totalPercent -= s.percentages.missingAmenity;
  if (!p.amenities?.balcony) totalPercent -= s.percentages.missingAmenity;

  // طبقه اول
  if (p.unitFloor === 1) totalPercent -= s.percentages.firstFloorPenalty;

  // فرمول جمعی
  const finalPrice = basePrice * (1 + (totalPercent / 100));
  return Math.round(finalPrice);
}

// تعیین رنگ کارت
export function getCardColor(price: number, estimated: number) {
  if (!price || !estimated) return 'border-border';
  if (price <= estimated * 0.9) return 'border-gold shadow-[0_0_15px_rgba(212,175,55,0.2)]'; // طلایی
  if (price > estimated * 1.1) return 'border-danger shadow-[0_0_15px_rgba(239,68,68,0.2)]'; // قرمز
  return 'border-success shadow-[0_0_15px_rgba(16,185,129,0.2)]'; // سبز
}
// اضافه کردن این تابع به انتهای فایل calculator.ts
export function formatPrice(price: number): string {
  if (!price) return '۰';
  if (price >= 1000000000) return (price / 1000000000).toLocaleString('fa-IR') + ' میلیارد';
  if (price >= 1000000) return (price / 1000000).toLocaleString('fa-IR') + ' میلیون';
  return price.toLocaleString('fa-IR');
}
