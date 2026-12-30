'use client';

import Link from 'next/link';
import { Camera, ChevronLeft, ImageOff, MapPin } from 'lucide-react';
import { ISSUE_SEVERITY_META, LAB_DEPARTMENTS, formatArabicDate } from '@/src/config/site';
import type { IssueRecord } from '@/src/types/qa';
import { SmartImage } from '@/src/components/SmartImage';
import { StatusLabel } from '@/src/components/StatusLabel';
import { SharePdfBar } from '@/src/components/SharePdfBar';

interface IssueHorizontalCardProps {
  issue: IssueRecord;
}

export function IssueHorizontalCard({ issue }: IssueHorizontalCardProps) {
  const sevMeta = ISSUE_SEVERITY_META[issue.severity];
  const cover = issue.photos[0];
  const href = `/issues/${issue.id}`;

  return (
    <article className="group w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600 rounded-2xl overflow-hidden transition-colors flex flex-row items-stretch">
      {/* Cover Photo (RTL start = right edge) */}
      <Link
        href={href}
        className="relative w-32 sm:w-48 md:w-56 shrink-0 bg-slate-100 dark:bg-slate-800 overflow-hidden block"
      >
        {cover ? (
          <>
            <SmartImage
              src={cover.url}
              alt={cover.caption || issue.title}
              className="w-full h-full object-cover min-h-[136px] sm:min-h-[164px] group-hover:scale-[1.03] transition-transform duration-300"
              fallbackLabel={issue.code}
            />
            {issue.photos.length > 0 && (
              <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950/75 text-white text-[11px] font-medium tabular-nums backdrop-blur-xs">
                <Camera className="w-3 h-3" />
                {issue.photos.length}
              </span>
            )}
          </>
        ) : (
          <div className="w-full h-full min-h-[136px] sm:min-h-[164px] flex flex-col items-center justify-center gap-1.5 text-slate-400 dark:text-slate-500 p-3">
            <ImageOff className="w-5 h-5 stroke-[1.5]" />
            <span className="text-[11px]">بدون صورة</span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="flex-1 min-w-0 p-3.5 sm:p-5 flex flex-col justify-between gap-3">
        <Link href={href} className="block space-y-1.5 min-w-0 text-right">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
            <span className="font-data text-slate-700 dark:text-slate-300 font-medium">{issue.code}</span>
            <span aria-hidden="true">·</span>
            <span>{LAB_DEPARTMENTS[issue.department]?.shortLabel}</span>
            <span className="hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline tabular-nums">{formatArabicDate(issue.reportedAt)}</span>
          </div>

          <h3 className="text-[15px] sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-[var(--accent-text)] transition-colors">
            {issue.title}
          </h3>

          <p className="hidden sm:block text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {issue.summary}
          </p>

          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 min-w-0 pt-0.5">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{issue.location}</span>
          </div>
        </Link>

        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <StatusLabel status={issue.status} className="text-[11px] sm:text-xs" />
            <span className={`font-medium whitespace-nowrap ${sevMeta.textClass}`}>
              {sevMeta.label}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <SharePdfBar
              variant="compact"
              title={issue.title}
              summary={issue.summary}
              path={href}
              showPdf={false}
            />
            <Link
              href={href}
              className="hidden sm:inline-flex items-center gap-1 font-medium accent-text whitespace-nowrap shrink-0 hover:underline"
            >
              التفاصيل
              <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
