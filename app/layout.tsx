import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import './globals.css';
import RootLayoutClient from './layout-client';

export const metadata: Metadata = {
  title: 'QuizIA - Apprentissage adaptatif par IA',
  description: 'Plateforme d\'apprentissage personnalisée avec IA pour étudiants',
  keywords: 'éducation, IA, apprentissage adaptatif, quiz',
  viewport: 'width=device-width, initial-scale=1',
  icons: {
    icon: [{ url: '/favicon.ico' }],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();

  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 min-h-screen">
        <RootLayoutClient session={session}>
          {children}
        </RootLayoutClient>
      </body>
    </html>
  );
}