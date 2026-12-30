'use client';

import { Check, Moon, Palette, Printer, Sun } from 'lucide-react';
import { ACCENT_PALETTES } from '@/src/config/site';
import { useQAStore } from '@/src/context/QAStoreContext';

export function ArchivePage() {
  const { darkMode, setDarkModeValue, accentColor, setAccentColor } = useQAStore();

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">الإعدادات</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          اختر وضع العرض واللون الأساسي للموقع — تُحفظ التفضيلات تلقائياً في متصفحك.
        </p>
      </div>

      {/* Theme Mode Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">وضع العرض</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            التبديل بين المظهر الفاتح والمظهر الداكن.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 max-w-md">
          <button
            type="button"
            onClick={() => setDarkModeValue(false)}
            className={`flex items-center justify-center gap-2.5 px-4 py-3 text-sm font-medium rounded-xl border transition-colors ${
              !darkMode
                ? 'accent-soft'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Sun className="w-4 h-4 shrink-0" />
            <span>الوضع الفاتح</span>
          </button>

          <button
            type="button"
            onClick={() => setDarkModeValue(true)}
            className={`flex items-center justify-center gap-2.5 px-4 py-3 text-sm font-medium rounded-xl border transition-colors ${
              darkMode
                ? 'accent-soft'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Moon className="w-4 h-4 shrink-0" />
            <span>الوضع الداكن</span>
          </button>
        </div>
      </section>

      {/* Primary Accent Color Picker */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-2.5">
          <Palette className="w-5 h-5 accent-text mt-0.5 shrink-0" />
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">اللون الأساسي</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              اختر لوناً متناسقاً يُطبّق على القوائم النشطة والأيقونات والأزرار والرسوم البيانية.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {ACCENT_PALETTES.map((palette) => {
            const active = accentColor === palette.id;
            return (
              <button
                key={palette.id}
                type="button"
                onClick={() => setAccentColor(palette.id)}
                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border transition-colors ${
                  active
                    ? 'accent-border bg-slate-50 dark:bg-slate-800/70'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-6 h-6 rounded-full shrink-0 border border-black/10 dark:border-white/15"
                    style={{ backgroundColor: palette.swatchHex }}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                    {palette.label}
                  </span>
                </span>
                {active && <Check className="w-4 h-4 accent-text shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Print Action */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">طباعة الصفحة الحالية</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            يمكنك طباعة أو حفظ أي تقرير كملف PDF مباشرة من المتصفح.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          <Printer className="w-4 h-4" />
          طباعة
        </button>
      </section>
    </div>
  );
}
