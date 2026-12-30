'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  HardDriveDownload,
  Loader2,
  Share,
  Smartphone,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { SITE_CONFIG } from '@/src/config/site';
import { usePWA } from '@/src/hooks/usePWA';

export function PWAInstallDialog() {
  const {
    dialogOpen,
    isInstalled,
    isInstallable,
    isIOS,
    cacheStatus,
    cachedCount,
    install,
    dismissInstallDialog,
    cacheAllOffline,
  } = usePWA();
  const [showGuide, setShowGuide] = useState(false);

  if (!dialogOpen || isInstalled) return null;

  const handlePrimaryInstall = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-dialog-title"
      onClick={dismissInstallDialog}
    >
      <div
        className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" aria-hidden="true" />
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <img
                src="/pwa-192x192.png"
                alt={SITE_CONFIG.brandName}
                className="w-14 h-14 rounded-2xl shrink-0 border border-slate-200/80 dark:border-slate-700 shadow-xs"
              />
              <div className="min-w-0">
                <h2
                  id="pwa-dialog-title"
                  className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug"
                >
                  تثبيت تطبيق {SITE_CONFIG.brandName}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  أضف الموقع على جوالك أو جهازك كتطبيق مستقل
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={dismissInstallDialog}
              className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              aria-label="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Concise Benefits */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200/80 dark:border-slate-800 rounded-xl bg-slate-50/70 dark:bg-slate-950/50">
            <div className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 dark:text-slate-300">
              <Smartphone className="w-4 h-4 accent-text shrink-0" />
              <span>أيقونة خاصة على الشاشة الرئيسية بدون شريط المتصفح</span>
            </div>
            <div className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 dark:text-slate-300">
              <WifiOff className="w-4 h-4 accent-text shrink-0" />
              <span>حفظ الصفحات والصور لتعمل حتى بدون اتصال إنترنت</span>
            </div>
            <div className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 dark:text-slate-300">
              <Zap className="w-4 h-4 accent-text shrink-0" />
              <span>فتح أسرع وتنقل مريح بيد واحدة على الموبايل</span>
            </div>
          </div>

          {/* Manual instructions when browser doesn't expose one-click prompt */}
          {showGuide && !isInstallable && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-4 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {isIOS ? (
                <>
                  <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Share className="w-4 h-4 accent-text shrink-0" />
                    خطوات التثبيت على آيفون / آيباد (Safari)
                  </div>
                  <ol className="list-decimal pr-5 space-y-1 text-slate-600 dark:text-slate-300">
                    <li>اضغط على زر <strong>المشاركة (Share)</strong> أسفل المتصفح.</li>
                    <li>مرّر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية</strong>.</li>
                    <li>اضغط <strong>إضافة</strong> ليظهر كتطبيق على هاتفك.</li>
                  </ol>
                </>
              ) : (
                <>
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    خطوات التثبيت من المتصفح
                  </div>
                  <ol className="list-decimal pr-5 space-y-1 text-slate-600 dark:text-slate-300">
                    <li>افتح قائمة المتصفح (الثلاث نقاط أعلى أو أسفل الشاشة).</li>
                    <li>اختر <strong>تثبيت التطبيق</strong> أو <strong>إضافة إلى الشاشة الرئيسية</strong>.</li>
                    <li>أكد التثبيت ليُحفظ على جهازك ويعمل أوفلاين.</li>
                  </ol>
                </>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={handlePrimaryInstall}
              className="accent-btn w-full min-h-[48px] px-4 py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {isInstallable
                  ? 'تثبيت التطبيق الآن'
                  : isIOS
                  ? 'عرض طريقة التثبيت على آيفون'
                  : 'تثبيت التطبيق على الجهاز'}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => void cacheAllOffline()}
                disabled={cacheStatus === 'caching'}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                {cacheStatus === 'caching' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    <span>جاري الحفظ...</span>
                  </>
                ) : cacheStatus === 'ready' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>تم الحفظ ({cachedCount})</span>
                  </>
                ) : (
                  <>
                    <HardDriveDownload className="w-3.5 h-3.5 shrink-0" />
                    <span>حفظ أوفلاين</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={dismissInstallDialog}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                لاحقاً
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
