import type { Metadata } from 'next';
import { Noto_Sans_Georgian } from 'next/font/google';

import './globals.css';

const georgian = Noto_Sans_Georgian({ variable: '--font-georgian', subsets: ['georgian', 'latin'] });

export const metadata: Metadata = {
  title: { default: 'EV Line ადმინი', template: '%s · EV Line ადმინი' },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ka" className={`${georgian.variable} antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
