import type { Metadata } from 'next';

import { CarForm } from '@/components/car-form';
import { PageTitle } from '@/components/ui';

export const metadata: Metadata = { title: 'ახალი მანქანა' };

export default function NewCarPage() {
  return (
    <>
      <PageTitle
        back={['/cars', 'მანქანები']}
        title="ჩვენი მანქანის დამატება"
        text="შენახვისთანავე აპში გამოჩნდება. კლიენტი აყვანის პუნქტს თვითონ აირჩევს."
      />
      <CarForm />
    </>
  );
}
