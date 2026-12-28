export type ReviewStatus = 'pending' | 'approved' | 'rejected';
export type RentalStatus = 'pending' | 'confirmed' | 'declined' | 'cancelled' | 'active' | 'completed';
export type WithdrawalStatus = 'pending' | 'paid' | 'rejected';

export type Photos = Record<string, string>;
export type Person = { id: string; name: string; phone: string };
export type Page<T> = { total: number; pageSize: number; items: T[] };

export type Stats = {
  waiting: {
    verifications: number;
    listings: number;
    withdrawals: number;
    rentals: number;
    cancellations: number;
  };
  users: number;
  liveCars: number;
  activeRentals: number;
  completedRentals: number;
  commission: number;
  companyIncome: number;
};

export type Verification = {
  userId: string;
  user: Person;
  identity: 'idCard' | 'passport';
  photos: Photos;
  status: ReviewStatus;
  reason: string | null;
  submittedAt: string;
};

export type Texts = { ka: string; en: string; ru: string };
export type Position = { latitude: number; longitude: number };
export type Place = Position & { address: string };

export type Car = {
  id: string;
  owner: Person;
  isCompany: boolean;
  status: ReviewStatus;
  rejectReason: string | null;
  paused: boolean;
  featured: boolean;
  brand: string;
  model: string;
  year: number;
  plate: string;
  fuel: 'electric' | 'hybrid';
  categories: string[];
  features: string[];
  seats: number;
  rangeKm: number;
  acceleration: number | null;
  horsepower: number | null;
  pricePerDay: number;
  place: Place | null;
  pickupIds: string[] | null;
  description: Texts;
  photos: Photos;
  isPhoto: boolean;
  documents: Photos;
  createdAt: string;
  rentals: number;
  openRentals: number;
};

export type Rental = {
  id: string;
  status: RentalStatus;
  car: { id: string; brand: string; model: string; plate: string; photos: Photos };
  renter: Person;
  owner: Person;
  isCompany: boolean;
  startsAt: string;
  endsAt: string;
  days: number;
  total: number;
  paidAmount: number;
  commission: number;
  extras: Texts[];
  pickup: { name: Texts; address: Texts; position: Position | null } | null;
  place: Place | null;
  deliveryAddress: string | null;
  pickedUpAt: string | null;
  returnedAt: string | null;
  createdAt: string;
  pickupPhotos: Photos;
  returnPhotos: Photos;
  cancelRequest: ReviewStatus | null;
  canAnswer: boolean;
};

export type Withdrawal = {
  id: string;
  user: Person;
  amount: number;
  iban: string;
  status: WithdrawalStatus;
  createdAt: string;
};

export type UserRow = Person & {
  role: 'user' | 'admin';
  createdAt: string;
  blockedAt: string | null;
  verification: ReviewStatus | 'none';
  cars: number;
  rentals: number;
};

export type UserDetails = UserRow & {
  avatarUrl: string | null;
  documents: Omit<Verification, 'user'> | null;
  balance: { available: number; held: number };
};

export type ConnectorType = 'CCS2' | 'Type 2' | 'CHAdeMO' | 'GB/T';
export type Charger = {
  id: string;
  name: Texts;
  address: Texts;
  latitude: number;
  longitude: number;
  powerKw: number;
  pricePerKwh: number;
  note: Texts | null;
  connectors: {
    id: string;
    type: ConnectorType;
    state: { status: 'available' } | { status: 'offline' } | { status: 'busy'; endsAt: number };
  }[];
};
export type ChargerInput = Omit<Charger, 'id' | 'connectors'> & {
  connectors: { type: string; status: string; minutes: number | null }[];
};

export type Action = {
  id: string;
  action: string;
  choice: string | null;
  status: number | null;
  createdAt: string;
  admin: string;
};

export type PickupPoint = { id: string; name: Texts; address: Texts; position: Position | null };
export type Extra = {
  id: string;
  icon: string;
  name: Texts;
  note: Texts;
  pricePerDay: number;
  active: boolean;
  needsAddress: boolean;
};
export type Question = { question: Texts; answer: Texts };
export type Discount = { days: number; percent: number };
export type Category = { id: string; icon: string; name: Texts };
export type Feature = { id: string; name: Texts };

export type SettingsValues = {
  support: { phone: string; email: string; hours: Texts; callNote: Texts; emailNote: Texts };
  faq: Question[];
  pickupPoints: PickupPoint[];
  extras: Extra[];
  discounts: Discount[];
  booking: { maxDays: number; startWithinDays: number };
  commissionPercent: number;
  minWithdrawal: number;
  carPrice: { min: number; max: number };
  renter: { minAge: number; minExperience: number };
  categories: Category[];
  features: Feature[];
  map: Position & { city: Texts };
  fastChargerKw: number;
  announcement: Texts;
  promo: { title: Texts; text: Texts };
  terms: Texts;
  privacy: Texts;
  rejectReasons: { cars: Texts[]; documents: Texts[] };
};
export type Settings = SettingsValues & { promoImageUrl: string | null };
