'use client';

import { useEffect, useState } from 'react';
import { Check, FileDown, Link2, MessageCircle, Share2 } from 'lucide-react';
import { buildWhatsAppShareUrl } from '@/src/lib/seo';

interface SharePdfBarProps {
  title: string;
  summary: string;
  path: string;
  variant?: 'full' | 'compact';
  showPdf?: boolean;
  onBeforePrint?: () => void;
  className?: string;
}

export function SharePdfBar({
  title,
  summary,
  path,
  variant = 'full',
  showPdf = true,
  onBeforePrint,
  className = '',
}: SharePdfBarProps) {
  const [copied, setCopied] = useState(false);
  const [pdfHint, setPdfHint] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [fullUrl, setFullUrl] = useState(path);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const normalized = path.startsWith('http')
      ? path
      : `${window.location.origin}${path.startsWith('/') ? '' : '/'}${path}`;
    setFullUrl(normalized);
    setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  }, [path]);

  const whatsappUrl = buildWhatsAppShareUrl(title, summary, fullUrl);

  const stop = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const handleCopyLink = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      try {
        const input = document.createElement('textarea');
        input.value = fullUrl;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      } catch {
        // Ignore clipboard restrictions
      }
    }
  };

  const handleNativeShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!navigator.share) return;
    try {
      await navigator.share({
        title,
        text: summary,
        url: fullUrl,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  const handleDownloadPdf = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onBeforePrint) onBeforePrint();
    setPdfHint(true);
    setTimeout(() => {
      window.print();
    }, 120);
    setTimeout(() => setPdfHint(false), 4500);
  };

  if (variant === 'compact') {
    return (
      <div
        className={`no-print inline-flex items-center gap-1 ${className}`}
        onClick={stop}
        aria-label="أزرار المشاركة"
      >
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={stop}
          title="مشاركة عبر واتساب"
          aria-label="مشاركة عبر واتساب"
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" />
        </a>
        <button
          type="button"
          onClick={handleCopyLink}
          title={copied ? 'تم نسخ الرابط' : 'نسخ رابط الصفحة'}
          aria-label="نسخ رابط الصفحة"
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Link2 className="w-3.5 h-3.5" />}
        </button>
      </div>
    );
  }

  return (
    <div className={`no-print space-y-2 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 bg-emerald-50/80 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>مشاركة عبر واتساب</span>
        </a>

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-emerald-700 dark:text-emerald-400">تم نسخ الرابط</span>
            </>
          ) : (
            <>
              <Link2 className="w-4 h-4 shrink-0" />
              <span>نسخ الرابط</span>
            </>
          )}
        </button>

        {canNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span>مشاركة</span>
          </button>
        )}

        {showPdf && (
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="accent-btn inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
          >
            <FileDown className="w-4 h-4 shrink-0" />
            <span>تنزيل PDF</span>
          </button>
        )}
      </div>

      {pdfHint && (
        <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 inline-block">
          في نافذة الطباعة، اختر الوجهة <strong>حفظ بتنسيق PDF</strong> لتنزيل الصفحة كاملةً بخط عربي واضح وصور مرتبة.
        </p>
      )}
    </div>
  );
}
