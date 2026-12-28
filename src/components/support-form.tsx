'use client';

import type { FormReader } from '@/lib/form';
import type { SettingsValues } from '@/lib/types';

import { Field, TextFields } from './fields';
import { ListEditor } from './list-editor';
import { SettingsForm } from './settings-form';
import { Card } from './ui';

type Support = Pick<SettingsValues, 'support' | 'faq'>;

function read(form: FormReader): Support {
  const phone = form.text('phone').replace(/[\s()-]/g, '');
  if (!/^(\+?\d{3,15})?$/.test(phone)) form.fail('phone', 'ტელეფონი ასე ჩაწერე: +995 32 200 00 00');
  return {
    support: {
      phone,
      email: form.text('email'),
      hours: form.optionalTexts('hours'),
      callNote: form.optionalTexts('callNote'),
      emailNote: form.optionalTexts('emailNote'),
    },
    faq: form.list('faq', (name) => ({
      question: form.texts(`${name}-question`),
      answer: form.texts(`${name}-answer`),
    })),
  };
}

export const SupportForm = ({ values: { support, faq } }: { values: Support }) => (
  <SettingsForm read={read}>
    {(wrong) => (
      <>
        <Card title="კონტაქტი">
          <div className="grid grid-cols-1 gap-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <Field
                name="phone"
                label="ტელეფონი"
                type="tel"
                placeholder="+995 32 200 00 00"
                defaultValue={support.phone}
                invalid={wrong('phone') || wrong('support')}
              />
              <Field
                name="email"
                label="ელფოსტა"
                type="email"
                maxLength={120}
                placeholder="info@example.ge"
                defaultValue={support.email}
                invalid={wrong('support')}
              />
            </div>
            <TextFields
              name="hours"
              label="სამუშაო საათები"
              value={support.hours}
              maxLength={40}
              invalid={wrong('hours')}
            />
            <TextFields
              name="callNote"
              label="ტექსტი ტელეფონთან"
              value={support.callNote}
              maxLength={60}
              invalid={wrong('callNote')}
            />
            <TextFields
              name="emailNote"
              label="ტექსტი ელფოსტასთან"
              value={support.emailNote}
              maxLength={60}
              invalid={wrong('emailNote')}
            />
          </div>
          <p className="mt-4 text-xs text-muted">
            საათები და ტექსტები სავალდებულო არ არის. ან სამივე ენაზე შეავსე, ან ცარიელი დატოვე.
          </p>
        </Card>
        <ListEditor
          name="faq"
          title="ხშირი კითხვები"
          hint="აპში ამავე რიგით გამოჩნდება."
          empty="კითხვა ჯერ არ არის."
          items={faq}
          max={40}
          heading={({ question }) => question.ka}
        >
          {(name, item) => (
            <>
              <TextFields
                name={`${name}-question`}
                label="კითხვა"
                value={item?.question}
                maxLength={200}
                invalid={wrong(`${name}-question`)}
                required
              />
              <TextFields
                name={`${name}-answer`}
                label="პასუხი"
                value={item?.answer}
                rows={4}
                maxLength={2000}
                invalid={wrong(`${name}-answer`)}
                required
              />
            </>
          )}
        </ListEditor>
      </>
    )}
  </SettingsForm>
);
