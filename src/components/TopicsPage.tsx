'use client';

import { BookOpen } from 'lucide-react';
import { useQAStore } from '@/src/context/QAStoreContext';
import { TopicHorizontalCard } from '@/src/components/TopicHorizontalCard';

export function TopicsPage() {
  const { topics } = useQAStore();

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">المواضيع والتقارير</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          لكل موضوع وتقرير رابط مستقل يمكنك مشاركته مباشرة مع صورة الغلاف عبر واتساب أو تنزيله كملف PDF.
        </p>
      </div>

      {topics.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center space-y-3">
          <BookOpen className="w-7 h-7 accent-text mx-auto stroke-[1.75]" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            لا توجد مواضيع مضافة حالياً
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            عندما يرسل مراقب الجودة محتوى موضوع وصوره هنا في المحادثة، سيُضاف كصفحة مستقلة ومرتبة في هذا القسم.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {topics.map((topic) => (
            <TopicHorizontalCard key={topic.id} topic={topic} />
          ))}
        </div>
      )}
    </div>
  );
}
