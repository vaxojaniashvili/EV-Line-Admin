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

export type Listing = {
  id: string;
  owner: Person;
  status: ReviewStatus;
  rejectReason: string | null;
  paused: boolean;
  brand: string;
  model: string;
  year: number;
  plate: string;
  fuel: 'electric' | 'hybrid';
  seats: number;
  rangeKm: number;
  pricePerDay: number;
  place: { latitude: number; longitude: number; address: string } | null;
  description: { ka: string };
  photos: Photos;
  documents: Photos;
  createdAt: string;
};

export type Rental = {
  id: string;
  status: RentalStatus;
  car: { id: string; brand: string; model: string; plate: string; photos: Photos };
  renter: Person;
  owner: Person;
  startsAt: string;
  endsAt: string;
  days: number;
  total: number;
  commission: number;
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
  verification: ReviewStatus | 'none';
  cars: number;
  rentals: number;
};
