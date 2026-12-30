import type { AccentColorId, IssueSeverity, IssueStatus, LabDepartmentId, ToolCategory } from '@/src/types/qa';

export const SITE_CONFIG = {
  brandName: 'تجميع',
  brandSubtitle: 'منصة مراقبة الجودة',
  inspectorName: 'مراقب الجودة',
  facilityName: 'قسم ضبط الجودة',
  storageKey: 'tajmee_qa_store_v2',
  themeKey: 'tajmee_theme_mode',
  accentKey: 'tajmee_accent_color',
  storeVersion: 2,
};

export interface AccentPalette {
  id: AccentColorId;
  label: string;
  swatchHex: string;
  chartLight: string;
  chartDark: string;
}

export const ACCENT_PALETTES: AccentPalette[] = [
  { id: 'blue', label: 'أزرق معملي', swatchHex: '#1d4ed8', chartLight: '#1d4ed8', chartDark: '#3b82f6' },
  { id: 'teal', label: 'أزرق مخضر', swatchHex: '#0f766e', chartLight: '#0f766e', chartDark: '#14b8a6' },
  { id: 'emerald', label: 'أخضر زمردي', swatchHex: '#047857', chartLight: '#047857', chartDark: '#10b981' },
  { id: 'indigo', label: 'نيلي متزن', swatchHex: '#4338ca', chartLight: '#4338ca', chartDark: '#6366f1' },
  { id: 'slate', label: 'رمادي أردوازي', swatchHex: '#334155', chartLight: '#334155', chartDark: '#94a3b8' },
  { id: 'amber', label: 'كهرماني دافئ', swatchHex: '#b45309', chartLight: '#b45309', chartDark: '#f59e0b' },
];

export const LAB_DEPARTMENTS: Record<LabDepartmentId, { label: string; shortLabel: string }> = {
  chemistry: { label: 'المحاليل والكواشف الكيميائية', shortLabel: 'الكواشف' },
  microbiology: { label: 'الأحياء الدقيقة والتعقيم', shortLabel: 'التعقيم' },
  glassware: { label: 'الزجاجيات والأدوات المخبرية', shortLabel: 'الزجاجيات' },
  calibration: { label: 'المعايرة والموازين الدقيقة', shortLabel: 'المعايرة' },
  cold_storage: { label: 'التبريد وحفظ العينات', shortLabel: 'التبريد' },
  packaging: { label: 'التعبئة والتوسيم والترميز', shortLabel: 'التوسيم' },
};

export const DEPARTMENT_LIST = Object.entries(LAB_DEPARTMENTS).map(([id, meta]) => ({
  id: id as LabDepartmentId,
  ...meta,
}));

export const ISSUE_STATUS_META: Record<
  IssueStatus,
  { label: string; textClass: string; symbol: string }
> = {
  open: {
    label: 'مفتوحة',
    textClass: 'text-rose-700 dark:text-rose-400',
    symbol: '▲',
  },
  in_review: {
    label: 'قيد المعالجة',
    textClass: 'text-amber-700 dark:text-amber-400',
    symbol: '◐',
  },
  monitoring: {
    label: 'تحت المتابعة',
    textClass: 'text-blue-700 dark:text-blue-400',
    symbol: '◎',
  },
  resolved: {
    label: 'مغلقة وتم الحل',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    symbol: '✓',
  },
};

export const ISSUE_SEVERITY_META: Record<
  IssueSeverity,
  { label: string; textClass: string; rank: number }
> = {
  critical: { label: 'حرجة', textClass: 'text-rose-700 dark:text-rose-400', rank: 4 },
  high: { label: 'مرتفعة', textClass: 'text-amber-700 dark:text-amber-400', rank: 3 },
  medium: { label: 'متوسطة', textClass: 'text-blue-700 dark:text-blue-400', rank: 2 },
  low: { label: 'منخفضة', textClass: 'text-slate-600 dark:text-slate-400', rank: 1 },
};

export const TOOL_CATEGORIES: Record<ToolCategory, string> = {
  calculations: 'حسابات الجودة',
  measurements: 'القياسات والتفاوت',
  sampling: 'العينات والفحص',
  conversions: 'تحويل الوحدات',
};

export const formatArabicDate = (isoDate: string): string => {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed);
};
