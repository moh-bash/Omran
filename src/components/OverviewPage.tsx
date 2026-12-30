'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, ArrowLeft, BookOpen, Settings, Wrench } from 'lucide-react';
import {
  ACCENT_PALETTES,
  DEPARTMENT_LIST,
  ISSUE_STATUS_META,
} from '@/src/config/site';
import { useQAStore } from '@/src/context/QAStoreContext';
import type { IssueStatus } from '@/src/types/qa';
import { IssueHorizontalCard } from '@/src/components/IssueHorizontalCard';
import { TopicHorizontalCard } from '@/src/components/TopicHorizontalCard';

const STATUS_COLORS: Record<IssueStatus, string> = {
  open: '#be123c',
  in_review: '#b45309',
  monitoring: '#0369a1',
  resolved: '#047857',
};

export function OverviewPage() {
  const { issues, topics, darkMode, accentColor } = useQAStore();
  const isEmpty = issues.length === 0 && topics.length === 0;

  const activePalette = ACCENT_PALETTES.find((p) => p.id === accentColor) ?? ACCENT_PALETTES[0];
  const barFill = darkMode ? activePalette.chartDark : activePalette.chartLight;

  const metrics = useMemo(() => {
    const total = issues.length;
    const open = issues.filter((i) => i.status === 'open' || i.status === 'in_review').length;
    const criticalOpen = issues.filter(
      (i) => (i.severity === 'critical' || i.severity === 'high') && i.status !== 'resolved'
    ).length;
    const resolved = issues.filter((i) => i.status === 'resolved').length;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    const photoCount =
      issues.reduce((sum, i) => sum + i.photos.length, 0) +
      topics.reduce((sum, t) => sum + t.sections.reduce((s, sec) => s + sec.photos.length, 0), 0);

    return { total, open, criticalOpen, resolved, resolutionRate, photoCount };
  }, [issues, topics]);

  const deptChartData = useMemo(() => {
    return DEPARTMENT_LIST.map((dept) => ({
      name: dept.shortLabel,
      count: issues.filter((i) => i.department === dept.id).length,
    })).filter((d) => d.count > 0);
  }, [issues]);

  const statusChartData = useMemo(() => {
    return (Object.keys(ISSUE_STATUS_META) as IssueStatus[])
      .map((status) => ({
        status,
        name: ISSUE_STATUS_META[status].label,
        value: issues.filter((i) => i.status === status).length,
        color: STATUS_COLORS[status],
      }))
      .filter((d) => d.value > 0);
  }, [issues]);

  const recentIssues = useMemo(() => {
    return [...issues].sort((a, b) => b.reportedAt.localeCompare(a.reportedAt)).slice(0, 5);
  }, [issues]);

  const axisColor = darkMode ? '#94a3b8' : '#64748b';
  const gridColor = darkMode ? '#1e293b' : '#e2e8f0';

  return (
    <div className="space-y-8">
      <div className="space-y-1.5 border-b border-slate-200 dark:border-slate-800 pb-6 max-w-2xl">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          منصة مراقبة الجودة
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          واجهة عرض مرتبة وقابلة للمشاركة لعرض مشاكل المعمل بالصور والملاحظات، وصفحات المواضيع والتقارير، مع إمكانية المشاركة عبر واتساب وتنزيل كل صفحة كملف PDF.
        </p>
      </div>

      {/* 4-Column KPI Strip */}
      <section
        aria-label="المؤشرات الرئيسية"
        className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 divide-y lg:divide-y-0 divide-x-0 lg:divide-x lg:divide-x-reverse divide-slate-200 dark:divide-slate-800"
      >
        <div className="p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">حالات قيد المتابعة</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-semibold font-data text-slate-900 dark:text-slate-100">
              {metrics.open}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">من {metrics.total}</span>
          </div>
        </div>

        <div className="p-5 border-r border-slate-200 dark:border-slate-800 lg:border-r-0">
          <div className="text-xs text-slate-500 dark:text-slate-400">أولوية مرتفعة أو حرجة</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-semibold font-data text-slate-900 dark:text-slate-100">
              {metrics.criticalOpen}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">حالة</span>
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">معدل الإغلاق</div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-3xl font-semibold font-data text-slate-900 dark:text-slate-100">
              {metrics.resolutionRate}
            </span>
            <span className="text-sm font-data text-slate-500 dark:text-slate-400">%</span>
          </div>
        </div>

        <div className="p-5 border-r border-slate-200 dark:border-slate-800 lg:border-r-0">
          <div className="text-xs text-slate-500 dark:text-slate-400">صفحات المواضيع والصور</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-semibold font-data text-slate-900 dark:text-slate-100">
              {topics.length}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {metrics.photoCount} صورة
            </span>
          </div>
        </div>
      </section>

      {isEmpty ? (
        <section className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-2">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              الموقع جاهز لاستقبال المحتوى
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              لا توجد بيانات مضافة حالياً. عندما يرسل مراقب الجودة أي موضوع أو مشكلة مع صورها وملاحظاتها أو يطلب أداة محددة في المحادثة، ستُضاف هنا مباشرة بنفس التصميم والتنسيق.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/issues"
              className="text-right bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl p-5 space-y-3 transition-colors"
            >
              <AlertTriangle className="w-5 h-5 accent-text" />
              <div className="space-y-1">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">مشاكل المعمل</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  عرض المشاكل الموثقة بالصور والتعليقات.
                </p>
              </div>
            </Link>

            <Link
              href="/topics"
              className="text-right bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl p-5 space-y-3 transition-colors"
            >
              <BookOpen className="w-5 h-5 accent-text" />
              <div className="space-y-1">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">المواضيع</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  صفحات التقارير والمواضيع المرتبة.
                </p>
              </div>
            </Link>

            <Link
              href="/tools"
              className="text-right bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl p-5 space-y-3 transition-colors"
            >
              <Wrench className="w-5 h-5 accent-text" />
              <div className="space-y-1">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">الأدوات</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  القسم المخصص للأدوات والحاسبات عند طلبها.
                </p>
              </div>
            </Link>

            <Link
              href="/settings"
              className="text-right bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl p-5 space-y-3 transition-colors"
            >
              <Settings className="w-5 h-5 accent-text" />
              <div className="space-y-1">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">الإعدادات</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  الوضع الفاتح والداكن واختيار اللون الأساسي.
                </p>
              </div>
            </Link>
          </div>
        </section>
      ) : (
        <>
          {issues.length > 0 && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-5">
                  توزيع الملاحظات حسب القسم
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={deptChartData} margin={{ top: 8, right: 8, left: -12, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: axisColor, fontSize: 12 }}
                        axisLine={{ stroke: gridColor }}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: axisColor, fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.04)' }}
                        contentStyle={{
                          backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                          borderColor: darkMode ? '#334155' : '#e2e8f0',
                          borderRadius: 8,
                          fontSize: 12,
                          color: darkMode ? '#f1f5f9' : '#0f172a',
                        }}
                        formatter={(val) => [`${val ?? 0} حالة`, 'العدد']}
                      />
                      <Bar dataKey="count" fill={barFill} radius={[6, 6, 0, 0]} maxBarSize={44} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
                  حالة المعالجة
                </h2>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={80}
                        paddingAngle={2}
                        strokeWidth={0}
                      >
                        {statusChartData.map((entry) => (
                          <Cell key={entry.status} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                          borderColor: darkMode ? '#334155' : '#e2e8f0',
                          borderRadius: 8,
                          fontSize: 12,
                          color: darkMode ? '#f1f5f9' : '#0f172a',
                        }}
                        formatter={(val) => [`${val ?? 0} حالة`, 'العدد']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-x-4 gap-y-2.5">
                  {statusChartData.map((entry) => (
                    <div key={entry.status} className="flex items-center justify-between text-xs gap-2">
                      <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300 truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: entry.color }}
                          aria-hidden="true"
                        />
                        {entry.name}
                      </span>
                      <span className="font-data font-medium text-slate-900 dark:text-slate-100">
                        {entry.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {recentIssues.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">أحدث المشاكل</h2>
                <Link
                  href="/issues"
                  className="accent-text inline-flex items-center gap-1.5 text-sm font-medium hover:underline whitespace-nowrap shrink-0"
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

          {topics.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">المواضيع والتقارير</h2>
                <Link
                  href="/topics"
                  className="accent-text inline-flex items-center gap-1.5 text-sm font-medium hover:underline whitespace-nowrap shrink-0"
                >
                  عرض المواضيع
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
              <div className="space-y-3.5">
                {topics.slice(0, 3).map((topic) => (
                  <TopicHorizontalCard key={topic.id} topic={topic} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
