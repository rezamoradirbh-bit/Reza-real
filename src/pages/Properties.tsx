import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Property } from '../db/database';
import PropertyCard from '../components/properties/PropertyCard';
import PropertyForm from '../components/properties/PropertyForm';
import { Plus, Search } from 'lucide-react';

export default function Properties() {
  const [showForm, setShowForm] = useState(false);
  const [editProperty, setEditProperty] = useState<Property | undefined>(undefined);
  const [tab, setTab] = useState<'available' | 'lost' | 'deleted' | 'done'>('available');
  const [search, setSearch] = useState('');

  // دریافت داده‌ها از دیتابیس به صورت زنده
  const properties = useLiveQuery(
    () => db.properties.where('status').equals(tab).reverse().sortBy('createdAt'),
    [tab]
  ) || [];

  const filtered = properties.filter(p => 
    p.ownerName.includes(search) || 
    p.address.includes(search) || 
    p.ownerPhone.includes(search)
  );

  const handleSave = async (data: Property) => {
    if (editProperty?.id) {
      await db.properties.update(editProperty.id, { ...data, updatedAt: Date.now() });
    } else {
      await db.properties.add({ ...data, createdAt: Date.now(), updatedAt: Date.now(), lastActivityAt: Date.now() });
    }
    setShowForm(false);
    setEditProperty(undefined);
  };

  const changeStatus = async (id: number, newStatus: Property['status']) => {
    await db.properties.update(id, { status: newStatus, updatedAt: Date.now() });
    setShowForm(false);
    setEditProperty(undefined);
  };

  const tabs = [
    { id: 'available', label: 'موجود' },
    { id: 'lost', label: 'منصرف' },
    { id: 'deleted', label: 'حذف' },
    { id: 'done', label: 'انجام‌شده' }
  ] as const;

  return (
    <div className="space-y-4 relative pb-20">
      <header className="pt-2 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">فایل‌ها</h1>
        </div>
        <button onClick={() => { setEditProperty(undefined); setShowForm(true); }} className="bg-primary p-2 rounded-full shadow-glow text-white">
          <Plus className="w-6 h-6" />
        </button>
      </header>

      {/* Search */}
      <div className="relative">
        <Search className="absolute right-3 top-3 w-5 h-5 text-muted" />
        <input 
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="جستجوی مالک، آدرس یا شماره..." 
          className="input pr-10" 
        />
      </div>

      {/* Tabs */}
      <div className="flex bg-surface-2 rounded-xl p-1">
        {tabs.map(t => (
          <button 
            key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 py-2 text-xs font-medium rounded-lg transition ${tab === t.id ? 'bg-primary text-white shadow-glow-sm' : 'text-muted hover:text-teal-50'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div>
        {filtered.length === 0 ? (
          <div className="text-center text-muted mt-10">هیچ فایلی در این بخش نیست.</div>
        ) : (
          filtered.map(p => (
            <PropertyCard 
              key={p.id} property={p} 
              onClick={() => {
                setEditProperty(p);
                setShowForm(true);
              }} 
            />
          ))
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50">
          <PropertyForm 
            initialData={editProperty} 
            onSave={handleSave} 
            onCancel={() => { setShowForm(false); setEditProperty(undefined); }}
          />
          {/* دکمه‌های وضعیت در حالت ویرایش */}
          {editProperty && (
             <div className="absolute bottom-4 left-4 right-4 flex gap-2 bg-bg/90 p-2 rounded-xl backdrop-blur border border-border">
               <button onClick={() => changeStatus(editProperty.id!, 'lost')} className="flex-1 bg-warning/20 text-warning py-2 text-xs rounded-lg">منصرف شد</button>
               <button onClick={() => changeStatus(editProperty.id!, 'deleted')} className="flex-1 bg-danger/20 text-danger py-2 text-xs rounded-lg">حذف شد</button>
               <button onClick={() => changeStatus(editProperty.id!, 'done')} className="flex-1 bg-success/20 text-success py-2 text-xs rounded-lg">انجام دادم</button>
             </div>
          )}
        </div>
      )}
    </div>
  );
}
