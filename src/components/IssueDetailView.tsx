'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ZoomIn } from 'lucide-react';
import { ISSUE_SEVERITY_META, LAB_DEPARTMENTS, formatArabicDate } from '@/src/config/site';
import type { IssueRecord, LabPhoto } from '@/src/types/qa';
import { SmartImage } from '@/src/components/SmartImage';
import { LightboxModal } from '@/src/components/LightboxModal';
import { StatusLabel } from '@/src/components/StatusLabel';
import { SharePdfBar } from '@/src/components/SharePdfBar';
import { PrintReportHeader } from '@/src/components/PrintReportHeader';

interface IssueDetailViewProps {
  issue: IssueRecord;
}

export function IssueDetailView({ issue }: IssueDetailViewProps) {
  const [lightboxState, setLightboxState] = useState<{ photos: LabPhoto[]; index: number } | null>(null);
  const sevMeta = ISSUE_SEVERITY_META[issue.severity];
  const path = `/issues/${issue.id}`;

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <Link
          href="/issues"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          العودة إلى مشاكل المعمل
        </Link>
      </div>

      <PrintReportHeader
        title={issue.title}
        subtitle={`${LAB_DEPARTMENTS[issue.department]?.label} — ${issue.location}`}
        code={issue.code}
        date={issue.reportedAt}
      />

      <article className="space-y-6">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-data text-slate-700 dark:text-slate-300">{issue.code}</span>
            <span aria-hidden="true">·</span>
            <span>{LAB_DEPARTMENTS[issue.department]?.label}</span>
            <span aria-hidden="true">·</span>
            <span className={`font-medium ${sevMeta.textClass}`}>الأولوية: {sevMeta.label}</span>
            <span aria-hidden="true">·</span>
            <StatusLabel status={issue.status} />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
            {issue.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
            {issue.summary}
          </p>

          <SharePdfBar
            title={`${issue.code} — ${issue.title}`}
            summary={issue.summary}
            path={path}
          />
        </header>

        <div className="print-avoid-break grid grid-cols-1 sm:grid-cols-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-slate-200 dark:divide-slate-800">
          <div className="p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">الموقع</div>
            <div className="mt-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
              {issue.location}
            </div>
          </div>
          <div className="p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">المراقب</div>
            <div className="mt-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
              {issue.reportedBy}
            </div>
          </div>
          <div className="p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">تاريخ الرصد</div>
            <div className="mt-1.5 text-sm font-medium text-slate-900 dark:text-slate-100 tabular-nums">
              {formatArabicDate(issue.reportedAt)}
            </div>
          </div>
        </div>

        {issue.rootCause || issue.correctiveAction ? (
          <div className="print-avoid-break grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">الملاحظة</h2>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {issue.observation}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
              {issue.rootCause && (
                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">السبب المحتمل</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {issue.rootCause}
                  </p>
                </div>
              )}
              {issue.correctiveAction && (
                <div
                  className={
                    issue.rootCause
                      ? 'pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1.5'
                      : 'space-y-1.5'
                  }
                >
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">الإجراء المطلوب</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {issue.correctiveAction}
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="print-avoid-break bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">الملاحظة</h2>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {issue.observation}
            </p>
          </div>
        )}

        {issue.photos.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              الصور المرفقة ({issue.photos.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-5">
              {issue.photos.map((photo, idx) => (
                <figure
                  key={photo.id}
                  className="print-avoid-break bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxState({ photos: issue.photos, index: idx })}
                    className="group relative aspect-4/3 overflow-hidden bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center p-2 focus:outline-none"
                  >
                    <SmartImage
                      src={photo.url}
                      alt={photo.caption || issue.title}
                      className="max-w-full max-h-full w-auto h-full object-contain rounded-lg group-hover:scale-[1.02] transition-transform duration-200"
                      fallbackLabel={photo.caption || issue.title}
                    />
                    <span className="no-print absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950/75 text-white text-xs">
                      <ZoomIn className="w-3.5 h-3.5" />
                      تكبير ورابط الصورة
                    </span>
                  </button>
                  <figcaption className="p-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800">
                    {photo.caption || 'صورة توثيقية.'}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
      </article>

      {lightboxState && (
        <LightboxModal
          photos={lightboxState.photos}
          currentIndex={lightboxState.index}
          onClose={() => setLightboxState(null)}
          onChangeIndex={(next) => setLightboxState((prev) => (prev ? { ...prev, index: next } : null))}
        />
      )}
    </div>
  );
}
