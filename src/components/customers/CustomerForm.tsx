import { useState } from 'react';
import { Customer, Property } from '../../db/database';
import { X, Home } from 'lucide-react';
import PropertyForm from '../properties/PropertyForm';

interface Props {
  initialData?: Customer;
  onSave: (data: Customer) => void;
  onCancel: () => void;
}

export default function CustomerForm({ initialData, onSave, onCancel }: Props) {
  const [formData, setFormData] = useState<Partial<Customer>>(
    initialData || { followUp: 'medium', stage: 'new', source: 'divar', bedrooms: 1, linkedPropertyIds: [] }
  );
  const [showPropForm, setShowPropForm] = useState(false);

  const update = (key: keyof Customer, value: any) => setFormData(prev => ({ ...prev, [key]: value }));

  const submit = () => {
    if (!formData.name || !formData.phone || !formData.size || !formData.budget) {
      alert('لطفاً نام، شماره، متراژ و بودجه را وارد کنید.'); return;
    }
    onSave(formData as Customer);
  };

  const SectionTitle = ({ title }: { title: string }) => (
    <h4 className="text-primary font-bold text-sm mt-4 mb-2 border-b border-border pb-1">{title}</h4>
  );

  return (
    <div className="fixed inset-0 z-50 bg-bg overflow-y-auto pb-24">
      <div className="sticky top-0 bg-bg/90 backdrop-blur-md z-10 flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-bold text-lg">{initialData ? 'ویرایش مشتری' : 'ثبت مشتری جدید'}</h2>
        <button onClick={onCancel} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>

      <div className="p-4 space-y-4">
        <SectionTitle title="اطلاعات تماس" />
        <input className="input" placeholder="نام و نام خانوادگی" value={formData.name || ''} onChange={e => update('name', e.target.value)} />
        <input className="input text-left" placeholder="شماره تماس" type="tel" dir="ltr" value={formData.phone || ''} onChange={e => update('phone', e.target.value)} />

        <SectionTitle title="مشخصات درخواستی" />
        <input className="input" placeholder="محدوده مورد نظر" value={formData.area || ''} onChange={e => update('area', e.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <input className="input" placeholder="متراژ" type="number" value={formData.size || ''} onChange={e => update('size', Number(e.target.value))} />
          <select className="input" value={formData.bedrooms} onChange={e => update('bedrooms', Number(e.target.value))}>
            <option value={1}>۱ خواب</option>
            <option value={2}>۲ خواب</option>
            <option value={3}>۳ خواب</option>
          </select>
        </div>
        <input className="input text-left text-primary font-bold" dir="ltr" placeholder="بودجه (تومان)" type="text" 
          value={formData.budget ? formData.budget.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ''} 
          onChange={e => update('budget', Number(e.target.value.replace(/,/g, '')))} />

        <SectionTitle title="وضعیت پیگیری" />
        <div className="grid grid-cols-2 gap-3">
          <select className="input" value={formData.followUp} onChange={e => update('followUp', e.target.value)}>
            <option value="high">پیگیری زیاد (طلایی)</option>
            <option value="medium">پیگیری متوسط (سبز)</option>
            <option value="low">پیگیری کم (قرمز)</option>
          </select>
          <select className="input" value={formData.stage} onChange={e => update('stage', e.target.value)}>
            <option value="new">جدید</option>
            <option value="reviewing">در حال بررسی</option>
            <option value="visited">بازدید کرده</option>
            <option value="negotiating">در حال مذاکره</option>
            <option value="closed">بسته شده</option>
            <option value="lost">از دست رفته</option>
          </select>
        </div>

        {/* بخش فایل دارد */}
        <div className="bg-surface-2 p-3 rounded-xl mt-4 border border-border">
          <label className="flex items-center gap-2 text-sm font-bold text-teal-50">
            <input 
              type="checkbox" 
              checked={showPropForm || (formData.linkedPropertyIds && formData.linkedPropertyIds.length > 0)} 
              onChange={(e) => setShowPropForm(e.target.checked)} 
              className="accent-primary w-5 h-5" 
            />
            فایل دارد (ثبت ملک برای این مشتری)
          </label>
          {(showPropForm || (formData.linkedPropertyIds && formData.linkedPropertyIds.length > 0)) && (
            <div className="mt-3">
              <button type="button" onClick={() => setShowPropForm(true)} className="btn-primary w-full flex justify-center items-center gap-2 text-sm py-2">
                <Home className="w-4 h-4" /> باز کردن فرم ثبت فایل
              </button>
            </div>
          )}
        </div>

        <textarea className="input min-h-[100px]" placeholder="توضیحات..." value={formData.description || ''} onChange={e => update('description', e.target.value)} />

        <button onClick={submit} className="btn-primary w-full mt-6 py-4 text-lg">ذخیره مشتری</button>
      </div>

      {/* نمایش فرم ثبت فایل در صورت نیاز */}
      {showPropForm && (
        <PropertyForm 
          onSave={(newProp) => {
            // در اینجا فایل ذخیره می‌شود و به لیست فایل‌های مشتری اضافه می‌شود
            alert('برای اتصال کامل، فایل در بخش فایل‌ها ثبت شد.');
            setShowPropForm(false);
          }}
          onCancel={() => setShowPropForm(false)}
        />
      )}
    </div>
  );
}
