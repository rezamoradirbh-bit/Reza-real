import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Property } from '../db/database';
import PropertyCard from '../components/properties/PropertyCard';
import PropertyForm from '../components/properties/PropertyForm';
import PropertyDetails from '../components/properties/PropertyDetails';
import { Plus, Search, MoreVertical } from 'lucide-react';

export default function Properties() {
  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | undefined>(undefined);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  
  const [tab, setTab] = useState<'available' | 'lost' | 'deleted' | 'done'>('available');
  const [search, setSearch] = useState('');

  const properties = useLiveQuery(
    () => db.properties.where('status').equals(tab).reverse().sortBy('createdAt'),
    [tab]
  ) || [];

  const filtered = properties.filter(p => 
    p.ownerName.includes(search) || p.address.includes(search) || p.ownerPhone.includes(search)
  );

  const handleSave = async (data: Property) => {
    if (selectedProperty?.id) {
      await db.properties.update(selectedProperty.id, { ...data, updatedAt: Date.now() });
    } else {
      await db.properties.add({ ...data, createdAt: Date.now(), updatedAt: Date.now(), lastActivityAt: Date.now() });
    }
    setShowForm(false);
    setShowDetails(false);
    setSelectedProperty(undefined);
  };

  const tabs = [
    { id: 'available', label: 'موجود' },
    { id: 'lost', label: 'منصرف' },
    { id: 'deleted', label: 'حذف' },
    { id: 'done', label: 'انجام‌شده' }
  ] as const;

  return (
    <div className="relative">
      {/* هدر شبیه اینستاگرام */}
      <header className="sticky top-0 bg-bg/95 backdrop-blur-md z-20 pt-4 pb-2 px-3 flex items-center justify-between gap-3 border-b border-border">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-2.5 w-4 h-4 text-muted" />
          <input 
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="جستجو..." 
            className="w-full bg-surface-2 rounded-lg pr-9 pl-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <button onClick={() => { setSelectedProperty(undefined); setShowForm(true); }} className="bg-primary p-2 rounded-full shadow-glow text-white">
          <Plus className="w-5 h-5" />
        </button>
        <button onClick={() => setShowFilterMenu(!showFilterMenu)} className="p-2">
          <MoreVertical className="w-6 h-6 text-teal-50" />
        </button>
      </header>

      {/* منوی سه نقطه */}
      {showFilterMenu && (
        <div className="absolute top-16 left-4 z-30 bg-surface-2 border border-border rounded-xl shadow-lg p-2 w-32 flex flex-col gap-1">
          {tabs.map(t => (
            <button 
              key={t.id} onClick={() => { setTab(t.id); setShowFilterMenu(false); }}
              className={`py-2 px-3 text-sm text-right rounded-lg ${tab === t.id ? 'bg-primary text-white' : 'text-muted hover:bg-surface-3'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* گرید عکس‌ها (لبه به لبه) */}
      <div className="grid grid-cols-3 gap-[1px] bg-border mt-1">
        {filtered.map(p => (
          <PropertyCard 
            key={p.id} property={p} 
            onClick={() => { setSelectedProperty(p); setShowDetails(true); }} 
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center text-muted mt-10 text-sm">هیچ فایلی در این بخش نیست.</div>
      )}

      {/* صفحه جزئیات (با عکس ورق‌خور و دکمه‌ها) */}
      {showDetails && selectedProperty && (
        <PropertyDetails 
          property={selectedProperty} 
          onClose={() => setShowDetails(false)}
          onEdit={() => { setShowDetails(false); setShowForm(true); }}
        />
      )}

      {/* فرم ثبت/ویرایش */}
      {showForm && (
        <PropertyForm 
          initialData={selectedProperty} 
          onSave={handleSave} 
          onCancel={() => { setShowForm(false); setSelectedProperty(undefined); }}
        />
      )}
    </div>
  );
}
