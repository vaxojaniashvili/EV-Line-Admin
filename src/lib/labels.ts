export const SLOT_LABELS: Record<string, string> = {
  licenseFront: 'მართვის მოწმობა, წინა მხარე',
  licenseBack: 'მართვის მოწმობა, უკანა მხარე',
  idFront: 'პირადობა, წინა მხარე',
  idBack: 'პირადობა, უკანა მხარე',
  passportPage: 'პასპორტი',
  idp: 'საერთაშორისო მოწმობა',
  front: 'წინიდან',
  back: 'უკნიდან',
  side: 'გვერდიდან',
  left: 'მარცხნიდან',
  right: 'მარჯვნიდან',
  interior: 'სალონი',
  dashboard: 'პანელი',
  registration: 'ტექპასპორტი',
  identity: 'მფლობელის პირადობა',
};

const ERRORS: Record<string, string> = {
  offline: 'ბექენდი არ პასუხობს. შეამოწმე, ჩართულია თუ არა.',
  'already-reviewed': 'ეს უკვე გადაწყვეტილია. გვერდი განაახლე.',
  'already-answered': 'ამას უკვე უპასუხეს ან ჯავშანი შეიცვალა. გვერდი განაახლე.',
  'cancel-requested': 'ჯერ გაუქმების მოთხოვნას უპასუხე.',
  'car-busy': 'ამ დღეებში მანქანა უკვე დაკავებულია.',
  'wrong-login': 'ტელეფონი ან პაროლი არასწორია.',
  'not-admin': 'ამ ანგარიშს ადმინის უფლება არ აქვს.',
  'too-many-attempts': 'ძალიან ბევრი მცდელობა იყო. სცადე 15 წუთში.',
  'too-many-requests': 'ძალიან ბევრი მოთხოვნაა. ცოტა ხანში სცადე.',
  'invalid-input': 'შეავსე ველები სწორად.',
  'not-found': 'ეს უკვე წაშლილია.',
  'plate-taken': 'ეს ნომერი სხვა მანქანაზე უკვე წერია.',
  'photos-missing': 'დაამატე მთავარი ფოტო.',
  'invalid-image': 'ფოტო ვერ გაიხსნა. სხვა სცადე.',
  'file-too-large': 'ფოტო ძალიან დიდია.',
  'car-has-bookings': 'ამ მანქანაზე დაუსრულებელი ჯავშანია. ჯერ ის დაასრულე ან გააუქმე.',
  'cannot-cancel': 'ამ ჯავშნის გაუქმება აღარ შეიძლება. გვერდი განაახლე.',
  'not-picked-up': 'მანქანა ახლა გზაში არ არის. გვერდი განაახლე.',
  'cannot-block-admin': 'ადმინის დაბლოკვა არ შეიძლება.',
  blocked: 'ეს ანგარიში დაბლოკილია.',
};

export const errorText = (code: string) => ERRORS[code] ?? 'ვერ მოხერხდა. კიდევ სცადე.';

export const FUELS: Record<string, string> = { electric: 'ელექტრო', hybrid: 'ჰიბრიდი' };
export const BODIES: Record<string, string> = { sedan: 'სედანი', suv: 'ჯიპი', other: 'სხვა' };
/** The same names as in the app. */
export const FEATURES: Record<string, string> = {
  fastCharge: 'სწრაფი დატენვა',
  autopilot: 'ავტოპილოტი',
  camera: '360° კამერა',
  panorama: 'პანორამული ჭერი',
  heatedSeats: 'გამათბობელი სავარძლები',
  awd: 'სრული ამძრავი',
  carplay: 'Apple CarPlay',
  climate: 'კლიმატ-კონტროლი',
};
export const EXTRAS: Record<string, string> = {
  insurance: 'სრული დაზღვევა',
  childSeat: 'ბავშვის სავარძელი',
};
export const PICKUPS: Record<string, string> = {
  vake: 'ვაკე',
  airport: 'აეროპორტი',
  batumi: 'ბათუმი',
  owner: 'მფლობელთან',
};
export const CONNECTOR_STATES: Record<string, string> = {
  available: 'თავისუფალი',
  busy: 'დაკავებული',
  offline: 'არ მუშაობს',
};
