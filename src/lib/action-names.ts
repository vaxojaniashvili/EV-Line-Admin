type ActionName = { label: string; choice?: string; href?: string };
type Rule = [pattern: RegExp, label: string, href?: (id: string) => string];

const car = (id: string) => `/cars/${id}`;
const rental = (id: string) => `/rentals/${id}`;
const user = (id: string) => `/users/${id}`;
const charger = (id: string) => `/chargers/${id}`;

const RULES: Rule[] = [
  [/^POST \/admin\/cars$/, 'დაამატა ჩვენი მანქანა', () => '/cars?owner=company'],
  [/^PUT \/admin\/cars\/([^/]+)$/, 'შეცვალა მანქანის მონაცემები', car],
  [/^PATCH \/admin\/cars\/([^/]+)$/, 'მანქანის ჩვენება აპში', car],
  [/^DELETE \/admin\/cars\/([^/]+)$/, 'წაშალა მანქანა'],
  [/^POST \/admin\/listings\/([^/]+)$/, 'მანქანის შემოწმება', car],
  [/^POST \/admin\/verifications\/([^/]+)$/, 'საბუთების შემოწმება', user],
  [/^POST \/admin\/withdrawals\/([^/]+)$/, 'თანხის გატანა', () => '/withdrawals'],
  [/^POST \/admin\/rentals\/([^/]+)\/cancellation$/, 'გაუქმების მოთხოვნა', rental],
  [/^POST \/admin\/rentals\/([^/]+)\/cancel$/, 'გააუქმა ჯავშანი', rental],
  [/^POST \/admin\/rentals\/([^/]+)\/complete$/, 'დაასრულა ქირაობა', rental],
  [/^POST \/admin\/rentals\/([^/]+)\/paid$/, 'ჯავშნის გადახდა', rental],
  [/^PATCH \/admin\/users\/([^/]+)$/, 'შეცვალა მომხმარებლის სახელი', user],
  [/^POST \/admin\/users\/([^/]+)\/block$/, 'მომხმარებლის დაბლოკვა', user],
  [/^POST \/admin\/chargers$/, 'დაამატა დამტენი', () => '/chargers'],
  [/^PUT \/admin\/chargers\/([^/]+)$/, 'შეცვალა დამტენი', charger],
  [/^DELETE \/admin\/chargers\/([^/]+)$/, 'წაშალა დამტენი'],
  [/^PUT \/admin\/settings$/, 'შეცვალა პარამეტრები', () => '/settings'],
  [/^PUT \/admin\/settings\/promo-image$/, 'შეცვალა ბანერის სურათი', () => '/settings/texts'],
  [/^DELETE \/admin\/settings\/promo-image$/, 'წაშალა ბანერის სურათი', () => '/settings/texts'],
];

const CHOICES: Record<string, string> = {
  'status:approved': 'დათანხმდა',
  'status:rejected': 'უარი თქვა',
  'status:paid': 'გადარიცხა',
  'paid:true': 'მონიშნა გადახდილად',
  'paid:false': 'მოხსნა გადახდის ნიშანი',
  'blocked:true': 'დაბლოკა',
  'blocked:false': 'განბლოკა',
  'paused:true': 'დამალა',
  'paused:false': 'გამოაჩინა',
  'featured:true': 'დაამატა გამორჩეულებში',
  'featured:false': 'ამოიღო გამორჩეულებიდან',
};

export function nameAction(action: string, choice: string | null): ActionName {
  for (const [pattern, label, href] of RULES) {
    const match = pattern.exec(action);
    if (match) return { label, choice: choice ? CHOICES[choice] : undefined, href: href?.(match[1]) };
  }
  return { label: 'სხვა ცვლილება' };
}
