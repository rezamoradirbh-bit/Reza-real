import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Customer } from '../db/database';
import CustomerCard from '../components/customers/CustomerCard';
import CustomerForm from '../components/customers/CustomerForm';
import CustomerDetails from '../components/customers/CustomerDetails'; // فایل جدید
import { Plus, Search } from 'lucide-react';

export default function Customers() {
  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false); // وضعیت جدید
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | undefined>(undefined);
  const [search, setSearch] = useState('');

  const customers = useLiveQuery(() => db.customers.reverse().sortBy('createdAt')) || [];

  const filtered = customers.filter(c => 
    c.name.includes(search) || c.phone.includes(search) || c.area.includes(search)
  );

  const handleSave = async (data: Customer) => {
    if (selectedCustomer?.id) {
      await db.customers.update(selectedCustomer.id, data);
    } else {
      await db.customers.add({ ...data, createdAt: Date.now(), lastContactAt: Date.now() });
    }
    setShowForm(false); setShowDetails(false); setSelectedCustomer(undefined);
  };

  return (
    <div className="space-y-4 relative pb-20">
      <header className="pt-2 flex justify-between items-center">
        <h1 className="text-2xl font-bold bg-primary-gradient bg-clip-text text-transparent">مشتری‌ها</h1>
        <button onClick={() => { setSelectedCustomer(undefined); setShowForm(true); }} className="bg-primary p-2 rounded-full shadow-glow text-white">
          <Plus className="w-6 h-6" />
        </button>
      </header>

      <div className="relative">
        <Search className="absolute right-3 top-3 w-5 h-5 text-muted" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="جستجوی نام یا شماره..." className="input pr-10" />
      </div>

      <div>
        {filtered.length === 0 ? (
          <div className="text-center text-muted mt-10">هیچ مشتری‌ای ثبت نشده است.</div>
        ) : (
          filtered.map(c => (
            <CustomerCard key={c.id} customer={c} onClick={() => { setSelectedCustomer(c); setShowDetails(true); }} />
          ))
        )}
      </div>

      {/* نمایش جزئیات */}
      {showDetails && selectedCustomer && (
        <CustomerDetails 
          customer={selectedCustomer} 
          onClose={() => setShowDetails(false)} 
          onEdit={() => { setShowDetails(false); setShowForm(true); }} 
        />
      )}

      {/* فرم ویرایش/ثبت */}
      {showForm && (
        <CustomerForm initialData={selectedCustomer} onSave={handleSave} onCancel={() => { setShowForm(false); setSelectedCustomer(undefined); }} />
      )}
    </div>
  );
}
