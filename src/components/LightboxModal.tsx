'use client';

import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Link2, X } from 'lucide-react';
import type { LabPhoto } from '@/src/types/qa';
import { formatArabicDate } from '@/src/config/site';
import { SmartImage } from '@/src/components/SmartImage';

interface LightboxModalProps {
  photos: LabPhoto[];
  currentIndex: number;
  onClose: () => void;
  onChangeIndex: (next: number) => void;
}

export function LightboxModal({ photos, currentIndex, onClose, onChangeIndex }: LightboxModalProps) {
  const photo = photos[currentIndex];
  const hasMultiple = photos.length > 1;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [currentIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (hasMultiple && e.key === 'ArrowLeft') {
        onChangeIndex((currentIndex + 1) % photos.length);
      }
      if (hasMultiple && e.key === 'ArrowRight') {
        onChangeIndex((currentIndex - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, hasMultiple, onChangeIndex, onClose, photos.length]);

  if (!photo) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const absoluteUrl = photo.url.startsWith('http')
    ? photo.url
    : `${origin}${photo.url.startsWith('/') ? '' : '/'}${photo.url}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(absoluteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/88 backdrop-blur-xs p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="معاينة الصورة المرفقة"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200/20 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            صورة {currentIndex + 1} من {photos.length}
            {photo.takenAt ? ` · ${formatArabicDate(photo.takenAt)}` : ''}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Link2 className="w-3.5 h-3.5" />}
              <span>{copied ? 'تم النسخ' : 'نسخ رابط الصورة'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="إغلاق المعاينة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-slate-950 flex items-center justify-center min-h-[260px] max-h-[68vh] overflow-hidden">
          <SmartImage
            src={photo.url}
            alt={photo.caption || 'صورة فحص معملي'}
            className="max-h-[68vh] w-auto object-contain"
            fallbackLabel={photo.caption}
          />

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={() => onChangeIndex((currentIndex - 1 + photos.length) % photos.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-900/75 text-white hover:bg-slate-900 flex items-center justify-center transition-colors"
                aria-label="الصورة السابقة"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((currentIndex + 1) % photos.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-900/75 text-white hover:bg-slate-900 flex items-center justify-center transition-colors"
                aria-label="الصورة التالية"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        <div className="px-6 py-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
          <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
            {photo.caption || 'لا يوجد وصف مرفق لهذه الصورة.'}
          </p>
        </div>
      </div>
    </div>
  );
}
