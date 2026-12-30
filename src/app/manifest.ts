import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/src/config/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.brandSubtitle}`,
    short_name: SITE_CONFIG.brandName,
    description: 'موقع لمشاركة ملاحظات وتقارير مراقبة الجودة والصور الخاصة بالمعمل.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    dir: 'rtl',
    lang: 'ar',
    background_color: '#f8fafc',
    theme_color: '#0f766e',
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
