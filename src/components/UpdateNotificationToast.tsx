'use client';

import Link from 'next/link';
import { Bell, CheckCircle2, RefreshCw, X } from 'lucide-react';
import { usePWA } from '@/src/hooks/usePWA';

export function UpdateNotificationToast() {
  const { updateNotice, isOnline, applyUpdate, dismissUpdateNotice } = usePWA();

  if (!updateNotice) return null;

  const isOfflineSaved = updateNotice.kind === 'offline_updated';
  const isNewContent = updateNotice.kind === 'new_content';
  const bottomOffset = isOnline ? 'bottom-20 lg:bottom-5' : 'bottom-32 lg:bottom-16';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`no-print fixed ${bottomOffset} left-4 right-4 sm:left-5 sm:right-auto sm:w-full sm:max-w-sm z-40 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg p-4 flex items-start gap-3 transition-all`}
    >
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
          isOfflineSaved
            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400'
            : 'accent-soft'
        }`}
      >
        {isOfflineSaved ? (
          <CheckCircle2 className="w-4 h-4" />
        ) : isNewContent ? (
          <Bell className="w-4 h-4 accent-text" />
        ) : (
          <RefreshCw className="w-4 h-4 accent-text" />
        )}
      </div>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
            {updateNotice.title}
          </p>
          <button
            type="button"
            onClick={dismissUpdateNotice}
            className="-mt-1 -ml-1 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            aria-label="إغلاق الإشعار"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {updateNotice.message}
        </p>

        {!isOfflineSaved && (
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {isNewContent && updateNotice.href ? (
              <Link
                href={updateNotice.href}
                onClick={dismissUpdateNotice}
                className="accent-btn inline-flex items-center justify-center min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap"
              >
                {updateNotice.actionLabel || 'عرض الجديد'}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => void applyUpdate()}
                className="accent-btn inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{updateNotice.actionLabel || 'تحديث الآن'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={dismissUpdateNotice}
              className="inline-flex items-center justify-center min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              لاحقاً
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
