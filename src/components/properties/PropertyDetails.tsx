import { useState, useEffect } from 'react';
import { Property, db, getSetting } from '../../db/database';
import { calculateEstimatedPrice, formatPrice } from '../../utils/calculator';
import { isPropertyMatchingCustomer } from '../../utils/matcher';
import { useLiveQuery } from 'dexie-react-hooks';
import { useCalcSettings } from '../../hooks/useCalcSettings';
import EventForm from '../calendar/EventForm';
import PropertyVisitForm from './PropertyVisitForm';
import VoiceRecorder from '../shared/VoiceRecorder';
import { X, Phone, MessageSquare, Edit, Calendar, Calculator, Users, Trash2, XCircle, CheckCircle, Share2, ShieldCheck, Megaphone, Eye, Plus, Mic } from 'lucide-react';

interface Props {
  property: Property;
  onClose: () => void;
  onEdit: () => void;
  onStatusChange: (id: number, status: Property['status']) => void;
}

export default function PropertyDetails({ property, onClose, onEdit, onStatusChange }: Props) {
  const calcSettings = useCalcSettings();
  const estimated = calculateEstimatedPrice(property, calcSettings);
  const diff = estimated ? ((property.price - estimated) / estimated) * 100 : 0;
  
  const [showEventForm, setShowEventForm] = useState(false);
  const [showVisitForm, setShowVisitForm] = useState(false);
  const [smsTemplate, setSmsTemplate] = useState('');
  const [activeTab, setActiveTab] = useState<'info' | 'visits' | 'ads' | 'appraisal'>('info');

  // هندل کردن دکمه برگشت گوشی
  useEffect(() => {
    window.history.pushState({ modal: true }, '');
    const handlePopState = () => onClose();
    window.addEventListener('popstate', handlePopState);
    getSetting('sms_template_owner', 'سلام، برای پیگیری فایل شما تماس گرفتم.').then(setSmsTemplate);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [onClose]);

  const matchingCustomers = useLiveQuery(async () => {
    const customers = await db.customers.toArray();
    return customers.filter(c => isPropertyMatchingCustomer(property, c));
  }, [property.id]) || [];

  const ads = useLiveQuery(() => db.ads.where('propertyId').equals(property.id!).toArray(), [property.id]) || [];
  const visits = useLiveQuery(() => db.visits.where('propertyId').equals(property.id!).reverse().sortBy('date'), [property.id]) || [];
  const allCustomers = useLiveQuery(() => db.customers.toArray(), []) || [];

  const handleShare = async () => {
    const text = `🏠 فایل املاک\n\n📍 موقعیت: ${property.location.replace('-', ' ')}\n📏 متراژ: ${property.area} متر\n🛏 خواب: ${property.bedrooms}\n💰 قیمت: ${formatPrice(property.price)}\n\n📝 توضیحات: ${property.description || 'ندارد'}`;
    if (navigator.share) await navigator.share({ title: 'مشخصات فایل', text });
    else { navigator.clipboard.writeText(text); alert('متن کپی شد.'); }
  };

  const toggleAppraisal = async () => {
    await db.properties.update(property.id!, { isAppraised: !property.isAppraised, appraisalDate: new Date().toLocaleDateString('fa-IR') });
    window.location.reload();
  };

  const addAd = async (site: string) => {
    await db.ads.add({ propertyId: property.id!, site: site as any, status: 'active', date: Date.now() });
  };

  const deleteAd = async (id: number) => {
    if(confirm('این آگهی حذف شود؟')) await db.ads.delete(id);
  };

  const deleteVisit = async (id: number) => {
    if(confirm('این بازدید حذف شود؟')) await db.visits.delete(id);
  };

  const sendSms = () => {
    const text = encodeURIComponent(`${smsTemplate}\n\nفایل: ${property.area} متری - ${formatPrice(property.price)}`);
    window.location.href = `sms:${property.ownerPhone}?body=${text}`;
  };

  const Row = ({ label, value }: { label: string, value: string | number | undefined }) => {
    if (!value) return null;
    return (
      <div className="flex justify-between border-b border-border/50 py-2">
        <span className="text-muted text-sm">{label}</span>
        <span className="text-sm font-medium text-teal-50 text-left">{value}</span>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-bg overflow-y-auto pb-24">
      <div className="sticky top-0 bg-bg/95 backdrop-blur-md z-10 flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-bold text-lg">جزئیات فایل</h2>
        <button onClick={onClose} className="p-2 bg-surface-2 rounded-full"><X className="w-5 h-5" /></button>
      </div>

      {property.photos && property.photos.length > 0 ? (
        <div className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar">
          {property.photos.map((media, idx) => (
            <div key={idx} className="w-full h-64 flex-shrink-0 snap-center bg-black flex items-center justify-center">
              {media.startsWith('data:video') ? (
                <video src={media} controls playsInline className="w-full h-full object-contain" />
              ) : (
                <img src={media} className="w-full h-full object-cover" />
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="w-full h-48 bg-surface-2 flex items-center justify-center text-muted">بدون عکس</div>
      )}

      <div className="p-4 space-y-4">
        <div className="card p-4 bg-surface-2 border border-primary/20">
          <div className="flex justify-between items-center mb-2">
            <span className="text-muted text-sm">قیمت مالک:</span>
            <span className="font-bold text-primary text-lg">{formatPrice(property.price)}</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-muted text-sm flex items-center gap-1"><Calculator className="w-4 h-4"/> پیشنهاد سیستم:</span>
            <span className="font-bold text-teal-200">{formatPrice(estimated)}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <button onClick={() => onStatusChange(property.id!, 'lost')} className="flex-1 bg-warning/10 text-warning py-2 text-xs rounded-lg border border-warning/30 flex justify-center items-center gap-1"><XCircle className="w-4 h-4"/> منصرف</button>
          <button onClick={() => onStatusChange(property.id!, 'deleted')} className="flex-1 bg-danger/10 text-danger py-2 text-xs rounded-lg border border-danger/30 flex justify-center items-center gap-1"><Trash2 className="w-4 h-4"/> حذف</button>
          <button onClick={() => onStatusChange(property.id!, 'done')} className="flex-1 bg-success/10 text-success py-2 text-xs rounded-lg border border-success/30 flex justify-center items-center gap-1"><CheckCircle className="w-4 h-4"/> انجام شد</button>
        </div>

        {/* تب‌ها */}
        <div className="flex bg-surface-2 rounded-xl p-1 overflow-x-auto hide-scrollbar">
          {[
            { id: 'info', label: 'مشخصات' },
            { id: 'visits', label: `بازدید (${visits.length})` },
            { id: 'ads', label: `آگهی (${ads.length})` },
            { id: 'appraisal', label: 'کارشناسی' }
          ].map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id as any)} className={`flex-1 py-2 px-3 whitespace-nowrap text-xs font-bold rounded-lg transition ${activeTab === t.id ? 'bg-primary text-white shadow-glow-sm' : 'text-muted'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'info' && (
          <>
            <div className="card p-4 border border-primary/30 bg-primary/5">
              <h3 className="font-bold text-primary mb-3 flex items-center gap-2"><Users className="w-5 h-5" /> مشتریان منطبق ({matchingCustomers.length} نفر)</h3>
              {matchingCustomers.length > 0 ? (
                <div className="space-y-2">
                  {matchingCustomers.map(c => (
                    <div key={c.id} className="flex justify-between items-center bg-surface-2 p-2 rounded-lg">
                      <div className="text-sm font-bold text-teal-50">{c.name}</div>
                      <a href={`tel:${c.phone}`} className="p-2 bg-primary/20 text-primary rounded-full"><Phone className="w-4 h-4" /></a>
                    </div>
                  ))}
                </div>
              ) : <p className="text-xs text-muted">موردی یافت نشد.</p>}
            </div>

            <div className="card p-4">
              <h3 className="font-bold text-primary mb-2 border-b border-border pb-1">اطلاعات کامل</h3>
              <Row label="نوع فایل" value={property.fileType} />
              <Row label="مالک" value={property.ownerName} />
              <Row label="شماره تماس" value={property.ownerPhone} />
              <Row label="آدرس" value={property.address} />
              <Row label="متراژ" value={`${property.area} متر`} />
              <Row label="خواب" value={`${property.bedrooms} خواب`} />
              <Row label="سن بنا" value={property.isFirstKey ? 'کلید نخورده' : `${property.age} سال`} />
              <Row label="طبقه" value={`${property.unitFloor} از ${property.totalFloors} طبقه`} />
              <Row label="وضعیت سکونت" value={property.occupancy === 'owner' ? 'مالک' : property.occupancy === 'tenant' ? 'مستاجر' : 'تخلیه'} />
              <Row label="بازسازی" value={property.renovation} />
              <Row label="شرایط بازدید" value={property.visitConditions} />
              <Row label="توضیحات" value={property.description} />
            </div>

            {/* بخش یادداشت صوتی */}
            <div className="card p-4">
              <h3 className="font-bold text-primary mb-2 border-b border-border pb-1 flex items-center gap-2"><Mic className="w-4 h-4"/> پیام‌های صوتی</h3>
              
              {/* لیست پیام‌های ذخیره شده */}
              {property.voiceNotes && property.voiceNotes.length > 0 && (
                <div className="space-y-2 mb-3">
                  {property.voiceNotes.map((voice, idx) => (
                    <div key={idx} className="bg-surface-2 p-2 rounded-lg flex items-center justify-between">
                      <audio src={voice} controls className="w-full h-8" />
                      <button onClick={async () => {
                        const newNotes = property.voiceNotes!.filter((_, i) => i !== idx);
                        await db.properties.update(property.id!, { voiceNotes: newNotes });
                        window.location.reload();
                      }} className="text-danger p-2 mr-2"><Trash2 className="w-4 h-4"/></button>
                    </div>
                  ))}
                </div>
              )}

              {/* کامپوننت ضبط صدا */}
              <VoiceRecorder onSave={async (base64) => {
                const newNotes = [...(property.voiceNotes || []), base64];
                await db.properties.update(property.id!, { voiceNotes: newNotes });
                window.location.reload();
              }} />
            </div>
          </>
        )}

        {activeTab === 'visits' && (
          <div className="card p-4 space-y-3">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold text-primary flex items-center gap-2"><Eye className="w-5 h-5" /> تاریخچه بازدیدها</h3>
              <button onClick={() => setShowVisitForm(true)} className="bg-primary text-white px-3 py-1.5 rounded-lg text-xs flex items-center gap-1"><Plus className="w-3 h-3"/> ثبت بازدید</button>
            </div>
            {visits.length > 0 ? visits.map(v => {
              const cust = allCustomers.find(c => c.id === v.customerId);
              return (
                <div key={v.id} className="flex justify-between items-start bg-surface-2 p-3 rounded-lg border border-border">
                  <div>
                    <div className="text-sm font-bold text-teal-50">{cust ? cust.name : 'ناشناس'}</div>
                    <div className="text-xs text-muted mt-1">نتیجه: {v.result === 'interested' ? 'علاقه‌مند' : 'نپسندید'}</div>
                    <div className="text-[10px] text-primary mt-1">{new Date(v.date).toLocaleDateString('fa-IR')}</div>
                  </div>
                  <button onClick={() => deleteVisit(v.id!)} className="text-danger p-1"><Trash2 className="w-4 h-4" /></button>
                </div>
              )
            }) : <p className="text-xs text-muted">هنوز بازدیدی ثبت نشده است.</p>}
          </div>
        )}

        {activeTab === 'ads' && (
          <div className="card p-4 space-y-3">
            <h3 className="font-bold text-primary flex items-center gap-2"><Megaphone className="w-5 h-5" /> مدیریت آگهی‌ها</h3>
            <div className="flex gap-2">
              <button onClick={() => addAd('divar')} className="flex-1 bg-surface-2 py-2 rounded-lg text-xs text-teal-50 border border-border">+ دیوار</button>
              <button onClick={() => addAd('sheypoor')} className="flex-1 bg-surface-2 py-2 rounded-lg text-xs text-teal-50 border border-border">+ شیپور</button>
              <button onClick={() => addAd('instagram')} className="flex-1 bg-surface-2 py-2 rounded-lg text-xs text-teal-50 border border-border">+ اینستاگرام</button>
            </div>
            {ads.length > 0 ? ads.map(ad => (
              <div key={ad.id} className="flex justify-between items-center bg-surface-2 p-2 rounded-lg text-sm border border-border">
                <span className="text-success">آگهی در {ad.site}</span>
                <button onClick={() => deleteAd(ad.id!)} className="text-danger p-1"><Trash2 className="w-4 h-4" /></button>
              </div>
            )) : <p className="text-xs text-muted">هنوز آگهی ثبت نشده.</p>}
          </div>
        )}

        {activeTab === 'appraisal' && (
          <div className="card p-4 space-y-3 text-center">
            <ShieldCheck className={`w-12 h-12 mx-auto ${property.isAppraised ? 'text-gold' : 'text-muted'}`} />
            <h3 className="font-bold text-lg text-teal-50">{property.isAppraised ? 'این فایل کارشناسی شده است' : 'هنوز کارشناسی نشده است'}</h3>
            {property.isAppraised && <p className="text-xs text-muted">تاریخ: {property.appraisalDate}</p>}
            <button onClick={toggleAppraisal} className={`btn-primary w-full max-w-[200px] mx-auto mt-4 py-2 ${property.isAppraised ? 'bg-danger/80 shadow-none' : ''}`}>
              {property.isAppraised ? 'لغو کارشناسی' : 'ثبت کارشناسی'}
            </button>
          </div>
        )}

        <div className="grid grid-cols-4 gap-2 py-2">
          <a href={`tel:${property.ownerPhone}`} className="btn-primary flex flex-col items-center justify-center py-2 text-[10px] gap-1"><Phone className="w-4 h-4" /> تماس</a>
          <button onClick={sendSms} className="btn-ghost flex flex-col items-center justify-center py-2 text-[10px] gap-1"><MessageSquare className="w-4 h-4" /> پیامک</button>
          <button onClick={handleShare} className="btn-ghost flex flex-col items-center justify-center py-2 text-[10px] gap-1"><Share2 className="w-4 h-4" /> کاتالوگ</button>
          <button onClick={() => setShowEventForm(true)} className="btn-ghost flex flex-col items-center justify-center py-2 text-[10px] gap-1"><Calendar className="w-4 h-4" /> یادآور</button>
        </div>
        
        <button onClick={onEdit} className="btn-ghost w-full py-3 text-sm flex items-center justify-center gap-2"><Edit className="w-4 h-4" /> ویرایش کامل فایل</button>
      </div>

      {showEventForm && <EventForm defaultTitle={`پیگیری فایل ${property.area} متری`} linkedId={property.id} linkedType="property" onClose={() => setShowEventForm(false)} />}
      {showVisitForm && <PropertyVisitForm propertyId={property.id!} onClose={() => setShowVisitForm(false)} />}
    </div>
  );
}
