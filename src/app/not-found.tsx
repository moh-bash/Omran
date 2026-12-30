import Link from 'next/link';
import { ArrowRight, FileQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-4 max-w-lg mx-auto mt-10">
      <FileQuestion className="w-8 h-8 accent-text mx-auto stroke-[1.75]" />
      <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">الصفحة غير موجودة</h1>
      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        تعذّر العثور على الصفحة أو التقرير المطلوب. يمكنك العودة إلى الصفحة الرئيسية وتصفح المشاكل والمواضيع المتاحة.
      </p>
      <Link
        href="/"
        className="accent-btn inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors"
      >
        <ArrowRight className="w-4 h-4" />
        العودة إلى الرئيسية
      </Link>
    </div>
  );
}
