import type { ChangeName } from './actions';
import type { Car, Charger, Rental, UserDetails, UserRow, Verification, Withdrawal } from './types';

import { formatGel } from './format';

/** One thing an admin can do. The same list fills the "⋯" menu of a row and the buttons of a page. */
export type Command = {
  change: ChangeName;
  id: string;
  label: string;
  /** Shown for a moment when it worked. */
  done: string;
  tone?: 'main' | 'danger';
  /** Asks first. With `reasons` the admin also has to write why, and the person sees it. */
  confirm?: { title: string; text: string; button: string; reasons?: string[] };
  /** The page to open afterwards, when the thing itself is gone. */
  leaveTo?: string;
};

const CAR_REASONS = [
  'ფოტოები ბუნდოვანია',
  'ტექპასპორტი არ იკითხება',
  'ნომერი არ ემთხვევა',
  'მფლობელი არ ემთხვევა',
];
const DOCUMENT_REASONS = [
  'ფოტო ბუნდოვანია',
  'საბუთი ბოლომდე არ ჩანს',
  'საბუთს ვადა გაუვიდა',
  'სახელი არ ემთხვევა',
];

export function carCommands(car: Car): Command[] {
  const { id } = car;
  const name = `${car.brand} ${car.model} (${car.plate})`;
  const list: Command[] = [];
  if (car.status === 'pending')
    list.push({ change: 'approveCar', id, label: 'დამტკიცება', done: 'მანქანა აპში გამოჩნდა', tone: 'main' });
  if (car.status === 'approved') {
    list.push(
      car.paused
        ? { change: 'showCar', id, label: 'აპში გამოჩენა', done: 'მანქანა ისევ ჩანს აპში' }
        : { change: 'hideCar', id, label: 'აპიდან დამალვა', done: 'მანქანა აპში აღარ ჩანს' },
      car.featured
        ? { change: 'unfeatureCar', id, label: 'გამორჩეულებიდან მოხსნა', done: 'აღარ არის გამორჩეული' }
        : {
            change: 'featureCar',
            id,
            label: 'გამორჩეულად მონიშვნა',
            done: 'მთავარ გვერდზე პირველი გამოჩნდება',
          },
    );
  }
  if (car.status === 'pending' || (car.status === 'approved' && !car.isCompany))
    list.push({
      change: 'rejectCar',
      id,
      label: car.status === 'pending' ? 'უარყოფა' : 'დამტკიცების მოხსნა',
      done: 'მფლობელი მიზეზს აპში დაინახავს',
      tone: 'danger',
      confirm: {
        title: car.status === 'pending' ? 'უარყოფა' : 'დამტკიცების მოხსნა',
        text: `${name} აპში არ გამოჩნდება. მფლობელი შეასწორებს და ხელახლა გამოგზავნის.`,
        button: car.status === 'pending' ? 'უარყოფა' : 'მოხსნა',
        reasons: CAR_REASONS,
      },
    });
  list.push({
    change: 'deleteCar',
    id,
    label: 'წაშლა',
    done: 'მანქანა წაიშალა',
    tone: 'danger',
    confirm: {
      title: 'მანქანის წაშლა',
      text:
        `${name} აპიდან და პანელიდან წაიშლება და უკან ვეღარ დააბრუნებ.` +
        (car.rentals ? ' ძველი ჯავშნები და მფლობელის შემოსავალი შენარჩუნდება.' : ''),
      button: 'წაშლა',
    },
  });
  return list;
}

export function rentalCommands(rental: Rental): Command[] {
  const { id } = rental;
  const list: Command[] = [];
  const asked = rental.cancelRequest === 'pending';
  if (asked)
    list.push(
      {
        change: 'agreeToCancel',
        id,
        label: 'გაუქმებაზე თანხმობა',
        done: 'ჯავშანი გაუქმდა',
        tone: 'main',
        confirm: {
          title: 'ჯავშნის გაუქმება',
          text: `${rental.renter.name} გაუქმებას ითხოვს. თანხმობის შემდეგ უკან ვეღარ დააბრუნებ.`,
          button: 'თანხმობა',
        },
      },
      { change: 'refuseToCancel', id, label: 'ჯავშანი ძალაში დარჩეს', done: 'ჯავშანი ძალაშია' },
    );
  if (rental.canAnswer)
    list.push(
      { change: 'confirmRental', id, label: 'დადასტურება', done: 'ჯავშანი დადასტურდა', tone: 'main' },
      {
        change: 'declineRental',
        id,
        label: 'უარის თქმა',
        done: 'მომხმარებელი უარს აპში დაინახავს',
        tone: 'danger',
        confirm: { title: 'უარი ჯავშანზე', text: 'უკან ვეღარ დააბრუნებ.', button: 'უარის თქმა' },
      },
    );
  if (rental.status === 'active')
    list.push({
      change: 'completeRental',
      id,
      label: 'ქირაობის დასრულება',
      done: 'ქირაობა დასრულდა',
      confirm: {
        title: 'ქირაობის დასრულება',
        text: 'გამოიყენე მაშინ, როცა მანქანა უკვე დაბრუნდა, მაგრამ მომხმარებელმა ფოტოები არ ატვირთა.',
        button: 'დასრულება',
      },
    });
  const canCancel = rental.status === 'confirmed' || (rental.status === 'pending' && !rental.canAnswer);
  if (canCancel && !asked)
    list.push({
      change: 'cancelRental',
      id,
      label: 'ჯავშნის გაუქმება',
      done: 'ჯავშანი გაუქმდა',
      tone: 'danger',
      confirm: {
        title: 'ჯავშნის გაუქმება',
        text: 'ორივე მხარე ამას მაშინვე დაინახავს აპში. უკან ვეღარ დააბრუნებ.',
        button: 'გაუქმება',
      },
    });
  return list;
}

export function documentCommands(check: Pick<Verification, 'userId' | 'status'>): Command[] {
  const list: Command[] = [];
  if (check.status === 'pending')
    list.push({
      change: 'approveDocuments',
      id: check.userId,
      label: 'საბუთების დამტკიცება',
      done: 'საბუთები დამტკიცდა',
      tone: 'main',
    });
  if (check.status !== 'rejected')
    list.push({
      change: 'rejectDocuments',
      id: check.userId,
      label: check.status === 'pending' ? 'უარყოფა' : 'დამტკიცების მოხსნა',
      done: 'მომხმარებელი მიზეზს აპში დაინახავს',
      tone: 'danger',
      confirm: {
        title: check.status === 'pending' ? 'საბუთების უარყოფა' : 'საბუთების დამტკიცების მოხსნა',
        text: 'სანამ ახალ საბუთებს არ ატვირთავს, მანქანას ვერ დაჯავშნის.',
        button: check.status === 'pending' ? 'უარყოფა' : 'მოხსნა',
        reasons: DOCUMENT_REASONS,
      },
    });
  return list;
}

export function userCommands(user: UserRow | UserDetails): Command[] {
  if (user.role === 'admin') return [];
  if (user.blockedAt)
    return [
      {
        change: 'unblockUser',
        id: user.id,
        label: 'განბლოკვა',
        done: 'მომხმარებელი განბლოკილია. მისი მანქანები დამალული დარჩა.',
      },
    ];
  return [
    {
      change: 'blockUser',
      id: user.id,
      label: 'დაბლოკვა',
      done: 'მომხმარებელი დაიბლოკა',
      tone: 'danger',
      confirm: {
        title: 'მომხმარებლის დაბლოკვა',
        text: `${user.name} აპიდან გამოვა, ვეღარ შევა და მისი მანქანები დაიმალება. უკვე არსებული ჯავშნები დარჩება.`,
        button: 'დაბლოკვა',
      },
    },
  ];
}

export function withdrawalCommands({ id, status, amount }: Withdrawal): Command[] {
  if (status !== 'pending') return [];
  return [
    {
      change: 'payWithdrawal',
      id,
      label: 'გადარიცხულია',
      done: 'მონიშნულია გადარიცხულად',
      tone: 'main',
      confirm: {
        title: 'თანხა გადარიცხულია?',
        text: `${formatGel(amount)} ბანკიდან უკვე გადარიცხე? ამ ღილაკით ფული არ იგზავნება.`,
        button: 'დიახ, გადარიცხულია',
      },
    },
    {
      change: 'rejectWithdrawal',
      id,
      label: 'უარყოფა',
      done: 'თანხა ბალანსზე დაბრუნდა',
      tone: 'danger',
      confirm: {
        title: 'გატანის უარყოფა',
        text: `${formatGel(amount)} მომხმარებლის ბალანსზე დაბრუნდება.`,
        button: 'უარყოფა',
      },
    },
  ];
}

export const chargerCommands = ({ id, name }: Charger): Command[] => [
  {
    change: 'deleteCharger',
    id,
    label: 'წაშლა',
    done: 'დამტენი წაიშალა',
    tone: 'danger',
    confirm: { title: 'დამტენის წაშლა', text: `„${name.ka}“ რუკიდან გაქრება.`, button: 'წაშლა' },
  },
];
