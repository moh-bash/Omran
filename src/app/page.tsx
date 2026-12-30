import { OverviewPage } from '@/src/components/OverviewPage';
import { SITE_CONFIG } from '@/src/config/site';
import { buildPageMetadata } from '@/src/lib/seo';

export const metadata = buildPageMetadata({
  title: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.brandSubtitle}`,
  description:
    'لوحة متابعة مراقبة الجودة لتوثيق مشاكل المعمل بالصور والملاحظات، وصفحات المواضيع والتقارير القابلة للمشاركة والتنزيل بصيغة PDF.',
  path: '/',
  type: 'website',
});

export default function HomePage() {
  return <OverviewPage />;
}
