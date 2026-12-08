import { useState } from 'react';
import { Property } from '../../db/database';
import { compressImage } from '../../utils/imageUtils';
import { X, Camera, Check, Calculator } from 'lucide-react';
import CalculatorModal from './CalculatorModal';

interface Props {
  initialData?: Property;
  onSave: (data: Property) => void;
  onCancel: () => void;
}

export default function PropertyForm({ initialData, onSave, onCancel }: Props) {
  const [formData, setFormData] = useState<Partial<Property>>(
    initialData || {
      fileType: 'personal', location: 'bahar-shomali', bedrooms: 1,
      amenities: { parking: false, storage: false, elevator: false, balcony: false, patio: false },
      isFirstKey: false, renovation: 'clean', qualityLocation: 'medium',
      qualityLight: 'medium', qualityMap: 'medium', qualityCommon: 'medium',
      occupancy: 'owner', photos: [], status: 'available', 
      tenant: { name: '', phone: '', vacateDate: '', note: '' },
      visitConditions: '', description: ''
    }
  );

  const [showCalc, setShowCalc] = useState(false);

  const update = (key: keyof Property, value: any) => setFormData(prev => ({ ...prev, [key]: value }));
  
  const updateTenant = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, tenant: { ...prev.tenant!, [key]: value } }));
  };

  const updateAmenity = (key: keyof NonNullable<Property['amenities']>) => {
    setFormData(prev => ({ ...prev, amenities: { ...prev.amenities!, [key]: !prev.amenities![key] } }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newPhotos = [...(formData.photos || [])];
    for (let i = 0; i < files.length; i++) {
      if (files[i].type.startsWith('video')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          newPhotos.push(e.target?.result as string);
          update('photos', newPhotos);
        };
        reader.readAsDataURL(files[i]);
      } else {
        const base64 = await compressImage(files[i]);
        newPhotos.push(base64);
      }
    }
    update('photos', newPhotos);
  };

  const removeMedia = (index: number) => {
    const newPhotos = [...(formData.photos || [])];
    newPhotos.splice(index, 1);
    update('photos', newPhotos);
  };

  const submit = () => {
    if (!formData.area || !formData.price || !formData.ownerName || !formData.address) {
      alert('لطفاً متراژ، قیمت، نام مالک و آدرس را وارد کنید.'); return;
    }
    onSave(formData as Property);
  };

  const SectionTitle = ({ title }: { title: string }) => (
    <h4 className="text-primary font-bold text-sm mt-5 mb-3 border-b border-border pb-1">{title}</h4>
  );

  return (
    <div className="fixed inset-0 z-[60] bg-bg overflow-y-auto pb-24">
      <div className="sticky top-0 bg-bg/95 backdrop-blur-md z-10 flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-bold text-lg text-teal-50">{initialData ? 'ویرایش فایل' : 'ثبت فایل جدید'}</h2>
        <button onClick={onCancel} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>

      <div className="p-4 space-y-4">
        <SectionTitle title="اطلاعات پایه" />
        <div className="grid grid-cols-2 gap-3">
          <select className="input" value={formData.fileType} onChange={e => update('fileType', e.target.value)}>
            <option value="personal">شخصی</option>
            <option value="investor">سرمایه‌گذار</option>
            <option value="colleague">همکار</option>
            <option value="builder">سازنده</option>
          </select>
          <select className="input" value={formData.location} onChange={e => update('location', e.target.value)}>
            <option value="bahar-shomali">بهار شمالی</option>
            <option value="bahar-jonoubi">بهار جنوبی</option>
            <option value="sazman-jonoub">سازمان جنوب</option>
            <option value="sazman-markaz">سازمان مرکزی</option>
            <option value="sazman-shomali">سازمان شمال</option>
            <option value="jonoob-ferdos">جنوب فردوس</option>
            <option value="shomal-ferdos">شمال فردوس</option>
          </select>
        </div>
        <input className="input" placeholder="نام و نام خانوادگی مالک" value={formData.ownerName || ''} onChange={e => update('ownerName', e.target.value)} />
        <input className="input text-left" placeholder="شماره تماس مالک" type="tel" dir="ltr" value={formData.ownerPhone || ''} onChange={e => update('ownerPhone', e.target.value)} />
        <input className="input" placeholder="آدرس دقیق ملک" value={formData.address || ''} onChange={e => update('address', e.target.value)} />

        <SectionTitle title="مشخصات ملک" />
        <div className="grid grid-cols-2 gap-3">
          <input className="input" placeholder="متراژ" type="number" value={formData.area || ''} onChange={e => update('area', Number(e.target.value))} />
          <select className="input" value={formData.bedrooms} onChange={e => update('bedrooms', Number(e.target.value))}>
            <option value={1}>۱ خواب</option>
            <option value={2}>۲ خواب</option>
            <option value={3}>۳ خواب</option>
          </select>
          <input className="input" placeholder="سن بنا (سال)" type="number" value={formData.age || ''} onChange={e => update('age', Number(e.target.value))} />
          <input className="input" placeholder="طبقه واحد" type="number" value={formData.unitFloor || ''} onChange={e => update('unitFloor', Number(e.target.value))} />
          <input className="input" placeholder="تعداد کل طبقات" type="number" value={formData.totalFloors || ''} onChange={e => update('totalFloors', Number(e.target.value))} />
          <input className="input" placeholder="واحد در هر طبقه" type="number" value={formData.unitsPerFloor || ''} onChange={e => update('unitsPerFloor', Number(e.target.value))} />
        </div>

        <div className="flex gap-4 p-3 bg-surface-2 rounded-xl">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={formData.isFirstKey} onChange={e => update('isFirstKey', e.target.checked)} className="accent-primary w-4 h-4" />
            کلید نخورده (نوساز)
          </label>
        </div>

        <SectionTitle title="امکانات" />
        <div className="flex flex-wrap gap-2">
          {['parking', 'storage', 'elevator', 'balcony', 'patio'].map((am) => (
            <button key={am} type="button" onClick={() => updateAmenity(am as any)}
              className={`px-3 py-2 rounded-lg text-xs flex items-center gap-1 border transition ${formData.amenities?.[am as keyof Property['amenities']] ? 'bg-primary/20 border-primary text-primary' : 'bg-surface-2 border-border text-muted'}`}>
              {formData.amenities?.[am as keyof Property['amenities']] && <Check className="w-3 h-3" />}
              {am === 'parking' ? 'پارکینگ' : am === 'storage' ? 'انباری' : am === 'elevator' ? 'آسانسور' : am === 'balcony' ? 'بالکن' : 'پاسیو'}
            </button>
          ))}
        </div>

        <SectionTitle title="وضعیت‌ها" />
        <div className="space-y-2">
          {[{ label: 'لوکیشن', key: 'qualityLocation' }, { label: 'نور', key: 'qualityLight' }, { label: 'نقشه', key: 'qualityMap' }, { label: 'مشاعات', key: 'qualityCommon' }].map(q => (
            <div key={q.key} className="flex items-center justify-between bg-surface-2 p-2 rounded-lg">
              <span className="text-sm text-muted">{q.label}</span>
              <div className="flex gap-1">
                {['bad', 'medium', 'good'].map(v => (
                  <button key={v} type="button" onClick={() => update(q.key as any, v)}
                    className={`px-3 py-1 text-xs rounded-md ${formData[q.key as keyof Property] === v ? 'bg-primary text-white' : 'bg-bg text-muted'}`}>
                    {v === 'bad' ? 'بد' : v === 'medium' ? 'متوسط' : 'خوب'}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <SectionTitle title="وضعیت سکونت" />
        <select className="input mb-2" value={formData.occupancy} onChange={e => update('occupancy', e.target.value)}>
          <option value="owner">مالک</option>
          <option value="tenant">مستاجر</option>
          <option value="vacant">تخلیه</option>
        </select>
        {formData.occupancy === 'tenant' && (
          <div className="space-y-2 bg-surface-2 p-3 rounded-xl border border-border">
            <input className="input" placeholder="نام مستاجر" value={formData.tenant?.name || ''} onChange={e => updateTenant('name', e.target.value)} />
            <input className="input text-left" placeholder="شماره تماس مستاجر" type="tel" dir="ltr" value={formData.tenant?.phone || ''} onChange={e => updateTenant('phone', e.target.value)} />
            <input className="input text-left" placeholder="تاریخ تخلیه" dir="ltr" value={formData.tenant?.vacateDate || ''} onChange={e => updateTenant('vacateDate', e.target.value)} />
            <input className="input" placeholder="توضیح در مورد مستاجر" value={formData.tenant?.note || ''} onChange={e => updateTenant('note', e.target.value)} />
          </div>
        )}

        {/* بخش جدید: شرایط و توضیحات */}
        <SectionTitle title="شرایط بازدید و توضیحات" />
        <textarea 
          className="input min-h-[60px]" 
          placeholder="شرایط بازدید (مثلاً: فقط عصرها هماهنگ کنید)..." 
          value={formData.visitConditions || ''} 
          onChange={e => update('visitConditions', e.target.value)} 
        />
        <textarea 
          className="input min-h-[100px]" 
          placeholder="توضیحات کامل ملک..." 
          value={formData.description || ''} 
          onChange={e => update('description', e.target.value)} 
        />

        <SectionTitle title="قیمت و رسانه" />
        <select className="input mb-2" value={formData.renovation} onChange={e => update('renovation', e.target.value)}>
          <option value="clean">تمیز (بدون بازسازی)</option>
          <option value="done">بازسازی شده</option>
          <option value="not-done">بازسازی نشده</option>
        </select>

        <div className="flex gap-2">
          <input className="input text-primary font-bold text-left flex-1" dir="ltr" placeholder="قیمت کل (تومان)" type="text" 
            value={formData.price ? formData.price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ''} 
            onChange={e => update('price', Number(e.target.value.replace(/,/g, '')))} />
          <button type="button" onClick={() => setShowCalc(true)} className="bg-primary/20 text-primary border border-primary/50 px-3 rounded-xl flex items-center justify-center">
            <Calculator className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto py-2">
          {formData.photos?.map((media, i) => (
            <div key={i} className="relative w-20 h-20 flex-shrink-0">
              {media.startsWith('data:video') ? (
                <video src={media} className="w-full h-full object-cover rounded-lg" />
              ) : (
                <img src={media} className="w-full h-full object-cover rounded-lg" />
              )}
              <button type="button" onClick={() => removeMedia(i)} className="absolute -top-1 -right-1 bg-danger text-white rounded-full p-1"><X className="w-3 h-3" /></button>
            </div>
          ))}
          <label className="w-20 h-20 flex-shrink-0 bg-surface-2 border border-dashed border-muted rounded-lg flex flex-col items-center justify-center text-muted cursor-pointer">
            <Camera className="w-6 h-6 mb-1" />
            <span className="text-[10px]">عکس/ویدیو</span>
            <input type="file" multiple accept="image/*,video/*" className="hidden" onChange={handleImageUpload} />
          </label>
        </div>

        <button type="button" onClick={submit} className="btn-primary w-full mt-6 py-4 text-lg">ذخیره فایل</button>
      </div>

      {showCalc && <CalculatorModal onClose={() => setShowCalc(false)} onApply={(p) => { update('price', p); setShowCalc(false); }} />}
    </div>
  );
}
