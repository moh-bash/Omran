'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, ZoomIn } from 'lucide-react';
import { LAB_DEPARTMENTS, formatArabicDate } from '@/src/config/site';
import type { LabPhoto, TopicPage } from '@/src/types/qa';
import { SmartImage } from '@/src/components/SmartImage';
import { LightboxModal } from '@/src/components/LightboxModal';
import { SharePdfBar } from '@/src/components/SharePdfBar';
import { PrintReportHeader } from '@/src/components/PrintReportHeader';
import { TomatoJarQCReport } from '@/src/components/reports/TomatoJarQCReport';

interface TopicDetailViewProps {
  topic: TopicPage;
}

function renderCustomReport(topic: TopicPage) {
  switch (topic.customReportId) {
    case 'tomato-jar-2kg':
      return <TomatoJarQCReport sharePath={`/topics/${topic.slug}`} />;
    default:
      return null;
  }
}

export function TopicDetailView({ topic }: TopicDetailViewProps) {
  const [lightboxState, setLightboxState] = useState<{ photos: LabPhoto[]; index: number } | null>(null);
  const path = `/topics/${topic.slug}`;
  const customView = renderCustomReport(topic);

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <Link
          href="/topics"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          العودة إلى المواضيع والتقارير
        </Link>
      </div>

      <PrintReportHeader
        title={topic.title}
        subtitle={`${topic.category} — ${LAB_DEPARTMENTS[topic.department]?.label}`}
        date={topic.updatedAt}
      />

      {customView ? (
        customView
      ) : (
        <article className="space-y-6">
          <header className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {topic.category} · {LAB_DEPARTMENTS[topic.department]?.label} ·{' '}
              <span className="tabular-nums">{formatArabicDate(topic.updatedAt)}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
              {topic.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              {topic.summary}
            </p>
            <SharePdfBar title={topic.title} summary={topic.summary} path={path} />
          </header>

          {topic.sections.map((section) => {
            const isSplit = section.layout !== 'gallery' && section.photos.length === 1;
            return (
              <section
                key={section.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
              >
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3">
                  {section.heading}
                </h2>

                <div
                  className={
                    isSplit && section.layout === 'split'
                      ? 'grid grid-cols-1 md:grid-cols-12 gap-6 items-start'
                      : 'space-y-5'
                  }
                >
                  <div
                    className={
                      isSplit && section.layout === 'split' ? 'md:col-span-6 space-y-4' : 'space-y-4'
                    }
                  >
                    {section.body && (
                      <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {section.body}
                      </p>
                    )}
                    {section.checklist && section.checklist.length > 0 && (
                      <ul className="space-y-2.5 pt-2">
                        {section.checklist.map((item, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                          >
                            <Check className="w-4 h-4 accent-text mt-0.5 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {section.photos.length > 0 && (
                    <div
                      className={
                        isSplit && section.layout === 'split'
                          ? 'md:col-span-6'
                          : 'grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-4'
                      }
                    >
                      {section.photos.map((photo, pIdx) => (
                        <figure
                          key={photo.id}
                          className="print-avoid-break bg-slate-50/70 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col"
                        >
                          <button
                            type="button"
                            onClick={() => setLightboxState({ photos: section.photos, index: pIdx })}
                            className="group relative w-full aspect-4/3 overflow-hidden bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center p-2"
                          >
                            <SmartImage
                              src={photo.url}
                              alt={photo.caption || section.heading}
                              className="max-w-full max-h-full w-auto h-full object-contain rounded-lg group-hover:scale-[1.02] transition-transform duration-200"
                              fallbackLabel={photo.caption || section.heading}
                            />
                            <span className="no-print absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-950/75 text-white text-xs">
                              <ZoomIn className="w-3 h-3" />
                              تكبير ورابط الصورة
                            </span>
                          </button>
                          {photo.caption && (
                            <figcaption className="p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed border-t border-slate-200/70 dark:border-slate-800">
                              {photo.caption}
                            </figcaption>
                          )}
                        </figure>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </article>
      )}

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
