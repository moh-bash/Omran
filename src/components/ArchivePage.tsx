'use client';

import {
  Check,
  CheckCircle2,
  Download,
  HardDriveDownload,
  Loader2,
  Moon,
  Palette,
  Printer,
  RefreshCw,
  Smartphone,
  Sun,
} from 'lucide-react';
import { ACCENT_PALETTES } from '@/src/config/site';
import { useQAStore } from '@/src/context/QAStoreContext';
import { usePWA } from '@/src/hooks/usePWA';

export function ArchivePage() {
  const { darkMode, setDarkModeValue, accentColor, setAccentColor } = useQAStore();
  const {
    isInstalled,
    isInstallable,
    cacheStatus,
    cachedCount,
    checkingUpdate,
    updateCheckResult,
    contentVersion,
    openInstallDialog,
    install,
    cacheAllOffline,
    checkForUpdates,
  } = usePWA();

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    openInstallDialog();
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">الإعدادات</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          تخصيص المظهر واللون الأساسي، وتثبيت الموقع كتطبيق مع حفظ الصفحات للعمل بدون إنترنت.
        </p>
      </div>

      {/* App Install & Offline Cache Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl accent-soft border flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5 accent-text" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              التطبيق والعمل بدون إنترنت
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              ثبّت الموقع على جوالك أو حاسوبك ليفتح كتطبيق مستقل، واحفظ جميع الصفحات والصور لتصفحها بدون إنترنت.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
          {isInstalled ? (
            <div className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-sm font-medium text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>التطبيق مثبت بالفعل على جهازك</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => void handleInstallClick()}
              className="accent-btn inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>تثبيت التطبيق على الجهاز</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void cacheAllOffline()}
            disabled={cacheStatus === 'caching'}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap disabled:opacity-60"
          >
            {cacheStatus === 'caching' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>جاري حفظ الصفحات والصور...</span>
              </>
            ) : cacheStatus === 'ready' ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>تحديث الحفظ أوفلاين ({cachedCount} عنصر)</span>
              </>
            ) : (
              <>
                <HardDriveDownload className="w-4 h-4 shrink-0" />
                <span>حفظ الصفحات للعمل أوفلاين</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => void checkForUpdates(true)}
            disabled={checkingUpdate}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 shrink-0 ${checkingUpdate ? 'animate-spin' : ''}`} />
            <span>{checkingUpdate ? 'جاري التحقق...' : 'التحقق من التحديثات'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          {updateCheckResult === 'up_to_date' && (
            <span className="text-emerald-700 dark:text-emerald-400">
              أنت تستخدم أحدث نسخة من المحتوى والتطبيق.
            </span>
          )}
          {updateCheckResult === 'update_found' && (
            <span className="accent-text font-medium">
              يتوفر تحديث جديد — يمكنك تطبيقه من الإشعار الظاهر على الشاشة.
            </span>
          )}
          {updateCheckResult === 'offline' && (
            <span className="text-amber-700 dark:text-amber-400">
              لا يوجد اتصال بالإنترنت للتحقق حالياً.
            </span>
          )}
          {updateCheckResult === 'error' && (
            <span className="text-rose-700 dark:text-rose-400">
              تعذّر التحقق من التحديثات حالياً.
            </span>
          )}
          {contentVersion && (
            <span className="text-slate-400 dark:text-slate-500 font-data mr-auto">
              v{contentVersion}
            </span>
          )}
        </div>

        {cacheStatus === 'error' && (
          <p className="text-xs text-rose-700 dark:text-rose-400">
            تعذّر إكمال الحفظ مؤقتاً — تأكد من الاتصال بالإنترنت وأعد المحاولة.
          </p>
        )}
      </section>

      {/* Theme Mode Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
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
            className={`flex items-center justify-center gap-2.5 min-h-[48px] px-4 py-3 text-sm font-medium rounded-xl border transition-colors ${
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
            className={`flex items-center justify-center gap-2.5 min-h-[48px] px-4 py-3 text-sm font-medium rounded-xl border transition-colors ${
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
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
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
                className={`flex items-center justify-between gap-3 min-h-[50px] px-4 py-3 rounded-xl border transition-colors ${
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
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">طباعة الصفحة الحالية</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            يمكنك طباعة أو حفظ أي تقرير كملف PDF مباشرة من المتصفح.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          <Printer className="w-4 h-4" />
          طباعة
        </button>
      </section>
    </div>
  );
}
