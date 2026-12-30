'use client';

import Link from 'next/link';
import { ArrowLeft, BookOpen, ChevronLeft, Layers } from 'lucide-react';
import { formatArabicDate } from '@/src/config/site';
import type { TopicPage } from '@/src/types/qa';
import { SmartImage } from '@/src/components/SmartImage';
import { SharePdfBar } from '@/src/components/SharePdfBar';

interface TopicHorizontalCardProps {
  topic: TopicPage;
}

export function TopicHorizontalCard({ topic }: TopicHorizontalCardProps) {
  const href = `/topics/${topic.slug}`;
  const photoCount = topic.sections.reduce((acc, s) => acc + s.photos.length, 0);

  return (
    <article className="group w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600 rounded-2xl overflow-hidden transition-colors flex flex-row items-stretch">
      <Link
        href={href}
        className="relative w-32 sm:w-48 md:w-56 shrink-0 bg-slate-100 dark:bg-slate-800 overflow-hidden block"
      >
        {topic.coverPhoto ? (
          <>
            <SmartImage
              src={topic.coverPhoto}
              alt={topic.title}
              className="w-full h-full object-cover min-h-[132px] sm:min-h-[156px] group-hover:scale-[1.03] transition-transform duration-300"
              fallbackLabel={topic.title}
            />
            {photoCount > 0 && (
              <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950/75 text-white text-[11px] font-medium tabular-nums backdrop-blur-xs">
                <Layers className="w-3 h-3" />
                {photoCount}
              </span>
            )}
          </>
        ) : (
          <div className="w-full h-full min-h-[132px] sm:min-h-[156px] flex flex-col items-center justify-center gap-1.5 text-slate-400 dark:text-slate-500 p-3">
            <BookOpen className="w-5 h-5 stroke-[1.5]" />
          </div>
        )}
      </Link>

      <div className="flex-1 min-w-0 p-3.5 sm:p-5 flex flex-col justify-between gap-3">
        <Link href={href} className="block space-y-1.5 text-right min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-slate-700 dark:text-slate-300">{topic.category}</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline tabular-nums">{formatArabicDate(topic.updatedAt)}</span>
          </div>

          <h3 className="text-[15px] sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-[var(--accent-text)] transition-colors">
            {topic.title}
          </h3>

          <p className="hidden sm:block text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {topic.summary}
          </p>
        </Link>

        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 tabular-nums">
            <Layers className="w-3.5 h-3.5 shrink-0" />
            {topic.customReportId
              ? 'تقرير تفاعلي'
              : `${topic.sections.length} أقسام`}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <SharePdfBar
              variant="compact"
              title={topic.title}
              summary={topic.summary}
              path={href}
              showPdf={false}
            />
            <Link
              href={href}
              className="hidden sm:inline-flex items-center gap-1 font-medium accent-text whitespace-nowrap hover:underline"
            >
              فتح
              <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function BackToTopicsLink() {
  return (
    <Link
      href="/topics"
      className="no-print inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
    >
      <ArrowLeft className="w-4 h-4 rotate-180" />
      العودة إلى المواضيع
    </Link>
  );
}
