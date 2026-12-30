'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, LayoutGrid, List, Search } from 'lucide-react';
import {
  DEPARTMENT_LIST,
  ISSUE_SEVERITY_META,
  LAB_DEPARTMENTS,
  formatArabicDate,
} from '@/src/config/site';
import { useQAStore } from '@/src/context/QAStoreContext';
import type { IssueStatus, LabDepartmentId } from '@/src/types/qa';
import { SmartImage } from '@/src/components/SmartImage';
import { StatusLabel } from '@/src/components/StatusLabel';
import { IssueHorizontalCard } from '@/src/components/IssueHorizontalCard';
import { SharePdfBar } from '@/src/components/SharePdfBar';

type StatusFilter = 'all' | IssueStatus;

export function IssuesPage() {
  const { issues } = useQAStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [deptFilter, setDeptFilter] = useState<'all' | LabDepartmentId>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return issues.filter((issue) => {
      if (statusFilter !== 'all' && issue.status !== statusFilter) return false;
      if (deptFilter !== 'all' && issue.department !== deptFilter) return false;
      if (!q) return true;
      return (
        issue.title.toLowerCase().includes(q) ||
        issue.code.toLowerCase().includes(q) ||
        issue.summary.toLowerCase().includes(q) ||
        issue.observation.toLowerCase().includes(q) ||
        issue.location.toLowerCase().includes(q)
      );
    });
  }, [issues, searchQuery, statusFilter, deptFilter]);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">مشاكل المعمل</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
          {issues.length > 0
            ? `${filteredIssues.length} حالة معروضة من أصل ${issues.length}.`
            : 'عرض منظم للمشاكل الموثقة بالصور والملاحظات.'}
        </p>
      </div>

      {issues.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center space-y-3">
          <AlertTriangle className="w-7 h-7 accent-text mx-auto stroke-[1.75]" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            لا توجد مشاكل مضافة حالياً
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            عندما يرسل مراقب الجودة تفاصيل مشكلة وصورها هنا في المحادثة، ستُضاف مباشرة في هذه الصفحة بنفس التنسيق.
          </p>
        </div>
      ) : (
        <>
          {/* Filters Toolbar */}
          <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[210px] sm:w-64 sm:flex-none">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="بحث بالعنوان أو الرمز..."
                  className="w-full pr-9 pl-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg accent-ring"
                />
              </div>

              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value as 'all' | LabDepartmentId)}
                aria-label="تصفية حسب القسم"
                className="px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg accent-ring"
              >
                <option value="all">جميع الأقسام</option>
                {DEPARTMENT_LIST.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.shortLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg overflow-x-auto max-w-full">
                {(
                  [
                    { id: 'all', label: 'الكل' },
                    { id: 'open', label: 'مفتوحة' },
                    { id: 'in_review', label: 'قيد المعالجة' },
                    { id: 'monitoring', label: 'تحت المتابعة' },
                    { id: 'resolved', label: 'مغلقة' },
                  ] as { id: StatusFilter; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      statusFilter === tab.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="عرض بطاقات أفقية"
                  title="بطاقات أفقية"
                  className={`p-1.5 rounded-md transition-colors ${
                    viewMode === 'list'
                      ? 'bg-white dark:bg-slate-900 accent-text shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="عرض شبكي"
                  title="عرض شبكي"
                  className={`p-1.5 rounded-md transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-slate-900 accent-text shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {filteredIssues.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-sm text-slate-500">
              لا توجد نتائج مطابقة للبحث أو التصفية.
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredIssues.map((issue) => {
                const sevMeta = ISSUE_SEVERITY_META[issue.severity];
                const cover = issue.photos[0];
                const href = `/issues/${issue.id}`;
                return (
                  <article
                    key={issue.id}
                    className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl overflow-hidden transition-colors flex flex-col"
                  >
                    <Link href={href} className="block">
                      {cover ? (
                        <div className="aspect-4/3 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                          <SmartImage
                            src={cover.url}
                            alt={cover.caption || issue.title}
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                            fallbackLabel={issue.title}
                          />
                        </div>
                      ) : (
                        <div className="aspect-4/3 w-full bg-slate-50 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 flex flex-col items-start justify-end p-5">
                          <span className="font-data text-xs text-slate-400 dark:text-slate-500">{issue.code}</span>
                          <span className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            تقرير نصي
                          </span>
                        </div>
                      )}
                    </Link>

                    <div className="p-5 flex-1 flex flex-col gap-3">
                      <Link href={href} className="flex-1 flex flex-col gap-2.5 text-right">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-data">{issue.code}</span>
                          <span aria-hidden="true">·</span>
                          <span>{LAB_DEPARTMENTS[issue.department]?.shortLabel}</span>
                          <span aria-hidden="true">·</span>
                          <StatusLabel status={issue.status} />
                        </div>

                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-[var(--accent-text)] transition-colors">
                          {issue.title}
                        </h3>

                        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {issue.summary}
                        </p>
                      </Link>

                      <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-2">
                          <span className={sevMeta.textClass}>أولوية {sevMeta.label}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formatArabicDate(issue.reportedAt)}</span>
                        </div>
                        <SharePdfBar
                          variant="compact"
                          title={issue.title}
                          summary={issue.summary}
                          path={href}
                          showPdf={false}
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredIssues.map((issue) => (
                <IssueHorizontalCard key={issue.id} issue={issue} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
