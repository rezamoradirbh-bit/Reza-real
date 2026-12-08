import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Customer } from '../db/database';
import CustomerCard from '../components/customers/CustomerCard';
import CustomerForm from '../components/customers/CustomerForm';
import CustomerDetails from '../components/customers/CustomerDetails';
import EventForm from '../components/calendar/EventForm';
import { Plus, Search } from 'lucide-react';

export default function Customers() {
  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | undefined>(undefined);
  const [showEvent, setShowEvent] = useState(false);
  const [search, setSearch] = useState('');

  const customers = useLiveQuery(() => db.customers.reverse().sortBy('createdAt')) || [];
  const filtered = customers.filter(c => c.name.includes(search) || c.phone.includes(search) || c.area.includes(search));

  const handleSave = async (data: Customer) => {
    if (selectedCustomer?.id) {
      await db.customers.update(selectedCustomer.id, data);
    } else {
      await db.customers.add({ ...data, createdAt: Date.now(), lastContactAt: Date.now() });
    }
    setShowForm(false); setShowDetails(false); setSelectedCustomer(undefined);
  };

  const handleDelete = async (id: number) => {
    if (confirm('آیا از حذف این مشتری مطمئن هستید؟')) {
      await db.customers.delete(id);
      setShowDetails(false);
    }
  };

  const handleAction = (customer: Customer, action: string) => {
    if (action === 'call') window.location.href = `tel:${customer.phone}`;
    if (action === 'sms') window.location.href = `sms:${customer.phone}`;
    if (action === 'event') { setSelectedCustomer(customer); setShowEvent(true); }
    if (action === 'delete') handleDelete(customer.id!);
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
            <CustomerCard 
              key={c.id} 
              customer={c} 
              onClick={() => { setSelectedCustomer(c); setShowDetails(true); }} 
              onAction={(action) => handleAction(c, action)}
            />
          ))
        )}
      </div>

      {showDetails && selectedCustomer && (
        <CustomerDetails 
          customer={selectedCustomer} 
          onClose={() => setShowDetails(false)} 
          onEdit={() => { setShowDetails(false); setShowForm(true); }} 
          onDelete={() => handleDelete(selectedCustomer.id!)}
        />
      )}

      {showForm && (
        <CustomerForm initialData={selectedCustomer} onSave={handleSave} onCancel={() => { setShowForm(false); setSelectedCustomer(undefined); }} />
      )}

      {showEvent && selectedCustomer && (
        <EventForm 
          defaultTitle={`پیگیری مشتری ${selectedCustomer.name}`}
          linkedId={selectedCustomer.id}
          linkedType="customer"
          onClose={() => setShowEvent(false)}
        />
      )}
    </div>
  );
}
