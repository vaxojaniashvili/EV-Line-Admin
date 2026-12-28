'use client';

import type { FormReader } from '@/lib/form';
import type { SettingsValues } from '@/lib/types';

import { TextFields } from './fields';
import { PromoImage } from './promo-image';
import { SettingsForm } from './settings-form';
import { Card } from './ui';

type AppTexts = Pick<SettingsValues, 'announcement' | 'promo' | 'terms' | 'privacy'>;
const LONG_TEXT = { rows: 12, maxLength: 40_000 };

const read = (form: FormReader): AppTexts => ({
  announcement: form.optionalTexts('announcement'),
  promo: { title: form.texts('promo-title'), text: form.texts('promo-text') },
  terms: form.optionalTexts('terms'),
  privacy: form.optionalTexts('privacy'),
});

const Hint = ({ children }: { children: string }) => (
  <p className="-mt-2 mb-4 max-w-prose text-sm text-muted">{children}</p>
);

type Props = { values: AppTexts; promoImageUrl: string | null };
export const TextsForm = ({ values, promoImageUrl }: Props) => (
  <SettingsForm read={read}>
    {(wrong) => (
      <>
        <Card title="განცხადება">
          <Hint>ჩანს მთავარი გვერდის თავში. თუ სათქმელი არაფერია, ცარიელი დატოვე.</Hint>
          <TextFields
            name="announcement"
            value={values.announcement}
            rows={3}
            maxLength={300}
            invalid={wrong('announcement')}
          />
        </Card>
        <Card title="ბანერი პროფილის გვერდზე">
          <div className="grid grid-cols-1 gap-4">
            <TextFields
              name="promo-title"
              label="სათაური"
              value={values.promo.title}
              maxLength={80}
              invalid={wrong('promo-title') || wrong('promo')}
              required
            />
            <TextFields
              name="promo-text"
              label="ტექსტი"
              value={values.promo.text}
              maxLength={160}
              invalid={wrong('promo-text') || wrong('promo')}
              required
            />
            <PromoImage key={promoImageUrl} url={promoImageUrl} />
          </div>
        </Card>
        <Card title="წესები და პირადი მონაცემები">
          <Hint>
            როცა ერთ-ერთს მაინც შეავსებ, რეგისტრაციისას ყველა უნდა დაეთანხმოს. ეს ტექსტები იურისტმა უნდა
            დაწეროს.
          </Hint>
          <div className="grid grid-cols-1 gap-4">
            <TextFields
              name="terms"
              label="წესები"
              value={values.terms}
              invalid={wrong('terms')}
              {...LONG_TEXT}
            />
            <TextFields
              name="privacy"
              label="პირადი მონაცემები"
              value={values.privacy}
              invalid={wrong('privacy')}
              {...LONG_TEXT}
            />
          </div>
        </Card>
      </>
    )}
  </SettingsForm>
);
