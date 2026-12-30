import { ArchivePage } from '@/src/components/ArchivePage';
import { buildPageMetadata } from '@/src/lib/seo';

export const metadata = buildPageMetadata({
  title: 'الإعدادات',
  description: 'تخصيص وضع العرض الفاتح أو الداكن واختيار اللون الأساسي لمنصة تجميع.',
  path: '/settings',
  type: 'website',
});

export default function SettingsRoutePage() {
  return <ArchivePage />;
}
