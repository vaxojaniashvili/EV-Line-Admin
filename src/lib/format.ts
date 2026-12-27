const zone = { timeZone: 'Asia/Tbilisi' } as const;
const dateTime = new Intl.DateTimeFormat('ka-GE', {
  ...zone,
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
const date = new Intl.DateTimeFormat('ka-GE', { ...zone, day: 'numeric', month: 'short', year: 'numeric' });
const number = new Intl.NumberFormat('ka-GE');

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
export const formatDate = (iso: string) => date.format(new Date(iso));
export const formatGel = (amount: number) => `${number.format(amount)} ₾`;
/** 555123456 -> 555 12 34 56 */
export const formatPhone = (phone: string) => phone.replace(/(\d{3})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4');
export const formatIban = (iban: string) => iban.replace(/(.{4})(?=.)/g, '$1 ');
/** Photos pass through this server, at the same address without the version. */
export const photoSrc = (url: string) => url.replace(/^\/v1/, '');
export const mapUrl = ({ latitude, longitude }: { latitude: number; longitude: number }) =>
  `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
