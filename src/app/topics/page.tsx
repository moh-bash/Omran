import { TopicsPage } from '@/src/components/TopicsPage';
import { INITIAL_TOPICS } from '@/src/data/topics';
import { buildPageMetadata } from '@/src/lib/seo';

export const metadata = buildPageMetadata({
  title: 'المواضيع والتقارير',
  description:
    'صفحات المواضيع والتقارير المصورة لمراقبة الجودة، لكل صفحة رابط مباشر وصورة غلاف مخصصة للمشاركة عبر واتساب وإمكانية تنزيلها بصيغة PDF.',
  path: '/topics',
  image: INITIAL_TOPICS[0]?.coverPhoto,
  type: 'website',
});

export default function TopicsRoutePage() {
  return <TopicsPage />;
}
