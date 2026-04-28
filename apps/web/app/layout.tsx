import './globals.css';
import type { ReactNode } from 'react';
import { AppNavigation } from './navigation';

export const metadata = {
  title: 'Scraperlead',
  description: 'Base app monorepo para Scraperlead',
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="es">
      <body>
        <AppNavigation />
        {children}
      </body>
    </html>
  );
}
