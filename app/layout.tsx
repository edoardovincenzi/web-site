import type { Metadata, Viewport } from 'next';
import { Mona_Sans } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages, getTranslations } from 'next-intl/server';
import Script from 'next/script';
import './globals.css';

const SITE_URL = 'https://www.edoardovincenzi.com';

const mona = Mona_Sans({
  variable: '--font-mona',
  subsets: ['latin'],
  axes: ['wdth'],
});

export const viewport: Viewport = {
  themeColor: '#121317',
};

// og:image and twitter:image come from app/opengraph-image.tsx, the icon from app/icon.tsx.
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: 'metadata' });

  return {
    metadataBase: new URL(SITE_URL),
    title: t('title'),
    description: t('description'),
    alternates: {
      canonical: '/',
      types: { 'text/plain': '/llms.txt' },
    },
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: SITE_URL,
      siteName: 'Edoardo Vincenzi',
      locale: locale === 'it' ? 'it_IT' : 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
    },
    manifest: '/site.webmanifest',
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  // Only the strings that client components read are sent to the browser.
  const { ui } = await getMessages();

  return (
    <html lang={locale} className={mona.variable}>
      <body className="antialiased">
        <NextIntlClientProvider messages={{ ui }}>{children}</NextIntlClientProvider>
        <Script defer async data-host="edoardovincenzi.com" src="https://liteanalytics.com/lite.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
