import { OverviewPage } from '@/src/components/OverviewPage';
import { SITE_CONFIG } from '@/src/config/site';
import { DEFAULT_OG_IMAGE, buildPageMetadata } from '@/src/lib/seo';

export const metadata = buildPageMetadata({
  title: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.brandSubtitle}`,
  description: 'موقع لمشاركة ملاحظات وتقارير مراقبة الجودة والصور الخاصة بالمعمل.',
  path: '/',
  image: DEFAULT_OG_IMAGE,
  type: 'website',
});

export default function HomePage() {
  return <OverviewPage />;
}
