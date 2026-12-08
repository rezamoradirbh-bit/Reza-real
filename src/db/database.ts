import Dexie, { Table } from 'dexie';

export type PropertyStatus = 'available' | 'lost' | 'deleted' | 'done';
export type Location7 =
  | 'bahar-shomali' | 'bahar-jonoubi'
  | 'sazman-jonoub' | 'sazman-markaz' | 'sazman-shomali'
  | 'jonoob-ferdos' | 'shomal-ferdos';
export type Quality = 'bad' | 'medium' | 'good';
export type Renovation = 'done' | 'not-done' | 'clean';

export interface Property {
  id?: number;
  fileType: 'personal' | 'investor' | 'colleague' | 'builder';
  ownerName: string;
  ownerPhone: string;
  location: Location7;
  address: string;
  area: number;
  bedrooms: 1 | 2 | 3;
  amenities: { parking: boolean; storage: boolean; elevator: boolean; balcony: boolean; patio: boolean };
  age: number;
  isFirstKey: boolean;
  unitFloor: number;
  totalFloors: number;
  unitsPerFloor: number;
  qualityLocation: Quality;
  qualityLight: Quality;
  qualityMap: Quality;
  qualityCommon: Quality;
  occupancy: 'owner' | 'tenant' | 'vacant';
  tenant?: { name: string; phone: string; vacateDate: string; note: string };
  visitConditions: string;
  description: string;
  renovation: Renovation;
  price: number;
  photos: string[];
  status: PropertyStatus;
  createdAt: number;
  updatedAt: number;
  isAppraised?: boolean;
  appraisalDate?: string;
  lastActivityAt: number;
  daysOnMarket?: number;
  voiceNotes?: string[]; // ذخیره پیام‌های صوتی به صورت Base64
}

export interface Customer {
  id?: number;
  name: string;
  phone: string;
  area: string;
  size: number;
  bedrooms: 1 | 2 | 3;
  budget: number;
  followUp: 'high' | 'medium' | 'low';
  stage: 'new' | 'reviewing' | 'visited' | 'negotiating' | 'closed' | 'lost';
  source: 'divar' | 'sheypoor' | 'instagram' | 'referral' | 'walkin' | 'incoming' | 'other';
  linkedPropertyIds: number[];
  description: string;
  createdAt: number;
  lastContactAt: number;
  lostReason?: string;
}

export interface Visit {
  id?: number;
  customerId: number;
  propertyId: number;
  date: number;
  result: 'interested' | 'not-interested' | 'follow-up' | 'next-appointment';
  note: string;
  createdAt: number;
}

export interface Call {
  id?: number;
  customerId?: number;
  propertyId?: number;
  ownerPhone?: string;
  date: number;
  result: 'answered' | 'no-answer' | 'busy' | 'wrong-number';
  note: string;
  createdAt: number;
}

export interface CalendarEvent {
  id?: number;
  title: string;
  date: number;
  time?: string;
  type: 'visit' | 'call' | 'appraisal' | 'vacate' | 'custom';
  linkedId?: number;
  linkedType?: 'property' | 'customer';
  done: boolean;
  note: string;
  createdAt: number;
}

export interface Appraisal {
  id?: number;
  propertyId: number;
  date: number;
  note: string;
  createdAt: number;
}

export interface Ad {
  id?: number;
  propertyId: number;
  site: 'divar' | 'sheypoor' | 'instagram' | 'other';
  status: 'active' | 'inactive';
  date: number;
  link?: string;
}

export class AppDatabase extends Dexie {
  properties!: Table<Property, number>;
  customers!: Table<Customer, number>;
  visits!: Table<Visit, number>;
  calls!: Table<Call, number>;
  events!: Table<CalendarEvent, number>;
  appraisals!: Table<Appraisal, number>;
  ads!: Table<Ad, number>;
  settings!: Table<{ key: string; value: unknown }, string>;

  constructor() {
    super('TehranRECRM');
    this.version(1).stores({
      properties: '++id, ownerPhone, status, location, area, price, createdAt, lastActivityAt',
      customers: '++id, phone, stage, source, lastContactAt, createdAt',
      visits: '++id, customerId, propertyId, date, createdAt',
      calls: '++id, customerId, propertyId, date, result, createdAt',
      events: '++id, date, done, type, linkedId',
      appraisals: '++id, propertyId, date',
      ads: '++id, propertyId, site, status, date',
      settings: 'key'
    });
  }
}

export const db = new AppDatabase();

// درخواست ذخیره‌سازی پایدار (جلوگیری از پاک شدن توسط مرورگر)
export async function requestPersistentStorage() {
  if (navigator.storage?.persist) {
    const already = await navigator.storage.persisted();
    if (!already) await navigator.storage.persist();
  }
}

// helpers settings
export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const row = await db.settings.get(key);
  return (row?.value as T) ?? fallback;
}

export async function setSetting(key: string, value: unknown) {
  await db.settings.put({ key, value });
}
