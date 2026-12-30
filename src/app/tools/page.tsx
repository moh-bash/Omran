import { ToolsPage } from '@/src/components/ToolsPage';
import { buildPageMetadata } from '@/src/lib/seo';

export const metadata = buildPageMetadata({
  title: 'الأدوات والحاسبات',
  description: 'قسم الأدوات والآلات الحاسبة المخصصة لمراقب الجودة ضمن منصة تجميع.',
  path: '/tools',
  type: 'website',
});

export default function ToolsRoutePage() {
  return <ToolsPage />;
}
