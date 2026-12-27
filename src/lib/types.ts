export type ReviewStatus = 'pending' | 'approved' | 'rejected';
export type RentalStatus = 'pending' | 'confirmed' | 'declined' | 'cancelled' | 'active' | 'completed';
export type WithdrawalStatus = 'pending' | 'paid' | 'rejected';

/** Photo addresses by slot, such as `front`. */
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

export type Car = {
  id: string;
  owner: Person;
  /** Ours, not added by a person in the app. */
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
  place: { latitude: number; longitude: number; address: string } | null;
  description: Texts;
  photos: Photos;
  /** False for cut-out pictures on a clear background. */
  isPhoto: boolean;
  documents: Photos;
  createdAt: string;
  rentals: number;
  /** Bookings that are not over yet. While there are any, the car cannot be deleted. */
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
  commission: number;
  extras: string[];
  pickupId: string;
  place: { latitude: number; longitude: number; address: string } | null;
  pickedUpAt: string | null;
  returnedAt: string | null;
  createdAt: string;
  pickupPhotos: Photos;
  returnPhotos: Photos;
  /** `pending` while the renter wants to cancel and nobody has answered. */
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
  connectors: {
    id: string;
    type: ConnectorType;
    state: { status: 'available' } | { status: 'offline' } | { status: 'busy'; endsAt: number };
  }[];
};
export type ChargerInput = Omit<Charger, 'id' | 'connectors'> & {
  connectors: { type: string; status: string; minutes: number | null }[];
};
