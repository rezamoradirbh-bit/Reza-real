import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Property } from '../db/database';
import PropertyCard from '../components/properties/PropertyCard';
import PropertyForm from '../components/properties/PropertyForm';
import PropertyDetails from '../components/properties/PropertyDetails';
import { Plus, Search } from 'lucide-react';

export default function Properties() {
  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | undefined>(undefined);
  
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

  return (
    <div className="space-y-4 relative pb-20">
      <header className="pt-2 flex justify-between items-center">
        <h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">فایل‌ها</h1>
        <button onClick={() => { setSelectedProperty(undefined); setShowForm(true); }} className="bg-primary p-2 rounded-full shadow-glow text-white">
          <Plus className="w-6 h-6" />
        </button>
      </header>

      <div className="relative">
        <Search className="absolute right-3 top-3 w-5 h-5 text-muted" />
        <input 
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="جستجوی مالک، آدرس..." 
          className="input pr-10" 
        />
      </div>

      <div className="flex bg-surface-2 rounded-xl p-1">
        {[
          { id: 'available', label: 'موجود' },
          { id: 'lost', label: 'منصرف' },
          { id: 'deleted', label: 'حذف' },
          { id: 'done', label: 'انجام‌شده' }
        ].map(t => (
          <button 
            key={t.id} onClick={() => setTab(t.id as any)}
            className={`flex-1 py-2 text-xs font-medium rounded-lg transition ${tab === t.id ? 'bg-primary text-white shadow-glow-sm' : 'text-muted hover:text-teal-50'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* لیست به صورت گرید ۳تایی */}
      <div className="grid grid-cols-3 gap-2">
        {filtered.map(p => (
          <PropertyCard 
            key={p.id} property={p} 
            onClick={() => {
              setSelectedProperty(p);
              setShowDetails(true);
            }} 
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center text-muted mt-10">هیچ فایلی در این بخش نیست.</div>
      )}

      {showDetails && selectedProperty && (
        <PropertyDetails 
          property={selectedProperty} 
          onClose={() => setShowDetails(false)}
          onEdit={() => { setShowDetails(false); setShowForm(true); }}
        />
      )}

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
