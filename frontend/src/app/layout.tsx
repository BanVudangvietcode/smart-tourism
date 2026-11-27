import type { Metadata } from 'next';
import Script from 'next/script';
import { AppProviders } from '@/providers';
import { AuthProvider, LoginModal } from '@/features/auth';
import 'leaflet/dist/leaflet.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Saigon Whispers | Thì Thầm Sài Gòn',
  description: 'Trải nghiệm du lịch và khám phá những âm thanh, hương vị bí ẩn của Sài Gòn.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="bg-gray-50 min-h-screen" suppressHydrationWarning>
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
        />
        <AppProviders>
          <AuthProvider>
            {children}
            <LoginModal />
          </AuthProvider>
        </AppProviders>
      </body>
    </html>
  );
}
