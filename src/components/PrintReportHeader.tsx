import { SITE_CONFIG, formatArabicDate } from '@/src/config/site';

interface PrintReportHeaderProps {
  title: string;
  subtitle?: string;
  code?: string;
  date?: string;
}

export function PrintReportHeader({ title, subtitle, code, date }: PrintReportHeaderProps) {
  return (
    <div className="print-only border-b-2 border-slate-900 pb-4 mb-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-slate-600">
            {SITE_CONFIG.brandName} — {SITE_CONFIG.brandSubtitle}
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">{title}</h1>
          {subtitle && <p className="text-xs text-slate-600 mt-1">{subtitle}</p>}
        </div>
        <div className="text-left text-[11px] text-slate-600 space-y-0.5 shrink-0">
          {code && <div className="font-data font-semibold text-slate-900">{code}</div>}
          {date && <div>التاريخ: {formatArabicDate(date)}</div>}
          <div>إعداد: {SITE_CONFIG.inspectorName}</div>
        </div>
      </div>
    </div>
  );
}
