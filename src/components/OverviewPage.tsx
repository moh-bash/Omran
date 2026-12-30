'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Download,
} from 'lucide-react';
import {
  ISSUE_STATUS_META,
  SITE_CONFIG,
} from '@/src/config/site';
import { useQAStore } from '@/src/context/QAStoreContext';
import { usePWA } from '@/src/hooks/usePWA';
import type { IssueStatus } from '@/src/types/qa';
import { IssueHorizontalCard } from '@/src/components/IssueHorizontalCard';
import { TopicHorizontalCard } from '@/src/components/TopicHorizontalCard';
import { SmartImage } from '@/src/components/SmartImage';

const STATUS_BAR_COLORS: Record<IssueStatus, string> = {
  open: 'bg-rose-600 dark:bg-rose-500',
  in_review: 'bg-amber-600 dark:bg-amber-500',
  monitoring: 'bg-sky-600 dark:bg-sky-500',
  resolved: 'bg-emerald-600 dark:bg-emerald-500',
};

export function OverviewPage() {
  const { issues, topics } = useQAStore();
  const { isInstalled, openInstallDialog } = usePWA();

  const metrics = useMemo(() => {
    const total = issues.length;
    const open = issues.filter((i) => i.status === 'open' || i.status === 'in_review').length;
    const photoCount =
      issues.reduce((sum, i) => sum + i.photos.length, 0) +
      topics.reduce((sum, t) => sum + t.sections.reduce((s, sec) => s + sec.photos.length, 0), 0);

    return { total, open, photoCount };
  }, [issues, topics]);

  const statusBreakdown = useMemo(() => {
    return (Object.keys(ISSUE_STATUS_META) as IssueStatus[])
      .map((status) => {
        const count = issues.filter((i) => i.status === status).length;
        const pct = issues.length > 0 ? Math.round((count / issues.length) * 100) : 0;
        return {
          status,
          label: ISSUE_STATUS_META[status].label,
          count,
          pct,
          barClass: STATUS_BAR_COLORS[status],
        };
      })
      .filter((d) => d.count > 0);
  }, [issues]);

  const recentIssues = useMemo(() => {
    return [...issues].sort((a, b) => b.code.localeCompare(a.code)).slice(0, 5);
  }, [issues]);

  return (
    <div className="space-y-7 sm:space-y-8">
      {/* Compact Photo-First Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden items-stretch">
        <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-center gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {SITE_CONFIG.brandName} · {SITE_CONFIG.brandSubtitle}
            </div>
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-snug">
              ملاحظات وتقارير مراقبة الجودة
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              موقع لمشاركة ملاحظات وتقارير مراقبة الجودة والصور الخاصة بالمعمل.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/issues"
              className="accent-btn inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>المشاكل ({metrics.total})</span>
            </Link>

            <Link
              href="/topics"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-medium border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>المواضيع ({topics.length})</span>
            </Link>

            {!isInstalled && (
              <button
                type="button"
                onClick={openInstallDialog}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium accent-text hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>تثبيت التطبيق</span>
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 relative bg-slate-100 dark:bg-slate-800 overflow-hidden aspect-[1200/630] lg:aspect-auto">
          <SmartImage
            src="/assets/aistudio/1798658935658_559eaef0.jpg"
            alt={`${SITE_CONFIG.brandName} — ${SITE_CONFIG.brandSubtitle}`}
            className="w-full h-full object-cover"
            fallbackLabel={SITE_CONFIG.brandName}
          />
        </div>
      </section>

      {/* Clean 4-Column Summary Strip */}
      <section
        aria-label="ملخص المحتوى"
        className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 divide-y lg:divide-y-0 divide-x-0 lg:divide-x lg:divide-x-reverse divide-slate-200 dark:divide-slate-800"
      >
        <div className="p-4 sm:p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">إجمالي المشاكل</div>
          <div className="mt-1 text-2xl sm:text-3xl font-bold font-data text-slate-900 dark:text-slate-100">
            {metrics.total}
          </div>
        </div>

        <div className="p-4 sm:p-5 border-r border-slate-200 dark:border-slate-800 lg:border-r-0">
          <div className="text-xs text-slate-500 dark:text-slate-400">بحاجة متابعة</div>
          <div className="mt-1 text-2xl sm:text-3xl font-bold font-data text-slate-900 dark:text-slate-100">
            {metrics.open}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">المواضيع والتقارير</div>
          <div className="mt-1 text-2xl sm:text-3xl font-bold font-data text-slate-900 dark:text-slate-100">
            {topics.length}
          </div>
        </div>

        <div className="p-4 sm:p-5 border-r border-slate-200 dark:border-slate-800 lg:border-r-0">
          <div className="text-xs text-slate-500 dark:text-slate-400">الصور الموثّقة</div>
          <div className="mt-1 text-2xl sm:text-3xl font-bold font-data text-slate-900 dark:text-slate-100">
            {metrics.photoCount}
          </div>
        </div>
      </section>

      {/* Topics & Reports */}
      {topics.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">المواضيع والتقارير</h2>
            <Link
              href="/topics"
              className="accent-text inline-flex items-center gap-1.5 text-sm font-medium hover:underline whitespace-nowrap shrink-0 min-h-[40px]"
            >
              عرض الكل
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3.5">
            {topics.map((topic) => (
              <TopicHorizontalCard key={topic.id} topic={topic} />
            ))}
          </div>
        </section>
      )}

      {/* Latest Issues */}
      {recentIssues.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">أحدث المشاكل</h2>
            <Link
              href="/issues"
              className="accent-text inline-flex items-center gap-1.5 text-sm font-medium hover:underline whitespace-nowrap shrink-0 min-h-[40px]"
            >
              عرض الكل
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3.5">
            {recentIssues.map((issue) => (
              <IssueHorizontalCard key={issue.id} issue={issue} />
            ))}
          </div>
        </section>
      )}

      {/* Lightweight Status Breakdown */}
      {statusBreakdown.length > 0 && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">حالة المشاكل</h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {metrics.total} إجمالي
            </span>
          </div>
          <div className="space-y-3.5">
            {statusBreakdown.map((item) => (
              <div key={item.status} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{item.label}</span>
                  <span className="font-data text-slate-500 dark:text-slate-400">
                    {item.count} ({item.pct}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.barClass}`}
                    style={{ width: `${Math.max(item.pct, 6)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
