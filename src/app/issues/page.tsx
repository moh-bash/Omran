import { IssuesPage } from '@/src/components/IssuesPage';
import { INITIAL_ISSUES } from '@/src/data/issues';
import { buildPageMetadata } from '@/src/lib/seo';

export const metadata = buildPageMetadata({
  title: 'مشاكل المعمل',
  description:
    'سجل مشاكل المعمل والملاحظات الميدانية الموثقة بالصور والتفاصيل الفنية والإجراءات التصحيحية، مع روابط مباشرة قابلة للمشاركة.',
  path: '/issues',
  image: INITIAL_ISSUES[0]?.photos[0]?.url,
  type: 'website',
});

export default function IssuesRoutePage() {
  return <IssuesPage />;
}
