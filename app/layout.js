import './globals.css';
import { StoreProvider } from '@/lib/store';
import { getCfg } from '@/lib/cfg';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'The Container · Order food in Ilorin', description: 'Jollof, pasta, sharwama, wings and boba. Order now or pre-order and save. Pick up or delivery in Ilorin.' };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default async function RootLayout({ children }) {
  const cfg = await getCfg();
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,700;9..144,900&family=Fredoka:wght@600;700&display=swap" rel="stylesheet" />
      </head>
      <body><StoreProvider cfg={cfg}>{children}</StoreProvider></body>
    </html>
  );
}
