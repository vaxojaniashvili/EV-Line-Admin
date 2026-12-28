import { Tabs } from '@/components/tabs';
import { PageTitle } from '@/components/ui';

export default function SettingsLayout({ children }: LayoutProps<'/settings'>) {
  return (
    <>
      <PageTitle title="პარამეტრები" text="რასაც აქ შეცვლი, აპში მაშინვე გამოჩნდება." />
      <Tabs
        label="პარამეტრების ნაწილები"
        items={[
          ['/settings', 'ფასები და ჯავშანი'],
          ['/settings/pickup', 'აყვანის ადგილები'],
          ['/settings/support', 'დახმარება'],
          ['/settings/texts', 'ტექსტები'],
          ['/settings/lists', 'სიები'],
        ]}
      />
      {children}
    </>
  );
}
