import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, IBM_Plex_Sans_Arabic } from 'next/font/google';
import '@/src/index.css';
import { QAStoreProvider } from '@/src/context/QAStoreContext';
import { PWAProvider } from '@/src/hooks/usePWA';
import { Layout } from '@/src/components/Layout';
import { PWAInstallDialog } from '@/src/components/PWAInstallDialog';
import { OfflineBanner } from '@/src/components/OfflineBanner';
import { UpdateNotificationToast } from '@/src/components/UpdateNotificationToast';
import { SITE_CONFIG } from '@/src/config/site';
import {
  DEFAULT_OG_HEIGHT,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_WIDTH,
  getSiteUrl,
  toAbsoluteUrl,
} from '@/src/lib/seo';

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans-arabic',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono-data',
  display: 'swap',
});

const siteUrl = getSiteUrl();
const defaultTitle = `${SITE_CONFIG.brandName} — ${SITE_CONFIG.brandSubtitle}`;
const defaultDescription =
  'موقع لمشاركة ملاحظات وتقارير مراقبة الجودة والصور الخاصة بالمعمل.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: `%s | ${SITE_CONFIG.brandName}`,
  },
  description: defaultDescription,
  applicationName: SITE_CONFIG.brandName,
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: SITE_CONFIG.brandName,
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: 'website',
    locale: 'ar_AR',
    siteName: defaultTitle,
    title: defaultTitle,
    description: defaultDescription,
    url: siteUrl,
    images: [
      {
        url: toAbsoluteUrl(DEFAULT_OG_IMAGE),
        secureUrl: toAbsoluteUrl(DEFAULT_OG_IMAGE).startsWith('https://')
          ? toAbsoluteUrl(DEFAULT_OG_IMAGE)
          : undefined,
        alt: defaultTitle,
        width: DEFAULT_OG_WIDTH,
        height: DEFAULT_OG_HEIGHT,
        type: 'image/jpeg',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: defaultTitle,
    description: defaultDescription,
    images: [toAbsoluteUrl(DEFAULT_OG_IMAGE)],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0f766e',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: defaultTitle,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'All',
  inLanguage: 'ar',
  url: siteUrl,
  description: defaultDescription,
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
};

// Prevent light/dark and accent flash before hydration
const themeBootstrapScript = `
(function() {
  try {
    var theme = localStorage.getItem('${SITE_CONFIG.themeKey}');
    if (theme === 'dark') document.documentElement.classList.add('dark');
    var accent = localStorage.getItem('${SITE_CONFIG.accentKey}');
    if (accent) document.documentElement.dataset.accent = accent;
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${ibmPlexArabic.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased selection:bg-teal-600/15 selection:text-teal-900 dark:selection:bg-teal-400/20 dark:selection:text-teal-200">
        <QAStoreProvider>
          <PWAProvider>
            <Layout>{children}</Layout>
            <PWAInstallDialog />
            <UpdateNotificationToast />
            <OfflineBanner />
          </PWAProvider>
        </QAStoreProvider>
      </body>
    </html>
  );
}
