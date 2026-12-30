import Link from 'next/link';
import { ArrowRight, BookOpen, AlertTriangle, WifiOff } from 'lucide-react';
import { INITIAL_ISSUES } from '@/src/data/issues';
import { INITIAL_TOPICS } from '@/src/data/topics';

export const metadata = {
  title: 'وضع عدم الاتصال',
};

export default function OfflinePage() {
  return (
    <div className="max-w-2xl mx-auto py-8 space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl accent-soft border mx-auto flex items-center justify-center">
          <WifiOff className="w-6 h-6 accent-text" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
          أنت تتصفح الآن بدون إنترنت
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          هذه الصفحة غير محفوظة محلياً بعد، لكن يمكنك فتح الصفحات والتقارير المحفوظة أدناه مباشرةً حتى يعود الاتصال.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="accent-btn inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            العودة إلى الرئيسية
          </Link>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 accent-text" />
          المشاكل المحفوظة
        </h2>
        <div className="space-y-2">
          {INITIAL_ISSUES.map((issue) => (
            <Link
              key={issue.id}
              href={`/issues/${issue.id}`}
              className="block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl px-4 py-3.5 text-sm font-medium text-slate-900 dark:text-slate-100 transition-colors"
            >
              {issue.code} — {issue.title}
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
          <BookOpen className="w-4 h-4 accent-text" />
          المواضيع والتقارير المحفوظة
        </h2>
        <div className="space-y-2">
          {INITIAL_TOPICS.map((topic) => (
            <Link
              key={topic.id}
              href={`/topics/${topic.slug}`}
              className="block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl px-4 py-3.5 text-sm font-medium text-slate-900 dark:text-slate-100 transition-colors"
            >
              {topic.title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
