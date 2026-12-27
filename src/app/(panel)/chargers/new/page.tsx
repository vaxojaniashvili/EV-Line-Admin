import type { Metadata } from 'next';

import { ChargerForm } from '@/components/charger-form';
import { PageTitle } from '@/components/ui';

export const metadata: Metadata = { title: 'ახალი დამტენი' };

export default function NewChargerPage() {
  return (
    <>
      <PageTitle
        back={['/chargers', 'დამტენები']}
        title="დამტენის დამატება"
        text="შენახვისთანავე აპის რუკაზე გამოჩნდება."
      />
      <ChargerForm />
    </>
  );
}
