'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertTriangle,
  BookOpen,
  Download,
  LayoutDashboard,
  Menu,
  Moon,
  Settings,
  Sun,
  Wrench,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '@/src/config/site';
import { useQAStore } from '@/src/context/QAStoreContext';
import { usePWA } from '@/src/hooks/usePWA';

interface LayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS: {
  href: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  match: (pathname: string) => boolean;
  key: 'overview' | 'issues' | 'topics' | 'tools' | 'settings';
}[] = [
  {
    key: 'overview',
    href: '/',
    label: 'الرئيسية',
    shortLabel: 'الرئيسية',
    icon: LayoutDashboard,
    match: (p) => p === '/',
  },
  {
    key: 'issues',
    href: '/issues',
    label: 'مشاكل المعمل',
    shortLabel: 'المشاكل',
    icon: AlertTriangle,
    match: (p) => p === '/issues' || p.startsWith('/issues/'),
  },
  {
    key: 'topics',
    href: '/topics',
    label: 'المواضيع',
    shortLabel: 'المواضيع',
    icon: BookOpen,
    match: (p) => p === '/topics' || p.startsWith('/topics/'),
  },
  {
    key: 'tools',
    href: '/tools',
    label: 'الأدوات',
    shortLabel: 'الأدوات',
    icon: Wrench,
    match: (p) => p === '/tools' || p.startsWith('/tools/'),
  },
  {
    key: 'settings',
    href: '/settings',
    label: 'الإعدادات',
    shortLabel: 'الإعدادات',
    icon: Settings,
    match: (p) => p === '/settings' || p.startsWith('/settings/'),
  },
];

export function Layout({ children }: LayoutProps) {
  const pathname = usePathname() || '/';
  const { darkMode, toggleDarkMode, issues, topics } = useQAStore();
  const { isInstalled, openInstallDialog } = usePWA();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const openIssuesCount = issues.filter((i) => i.status === 'open' || i.status === 'in_review').length;
  const currentNav = NAV_ITEMS.find((n) => n.match(pathname)) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Right Sidebar (RTL) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:right-0 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 z-30 no-print">
        <div className="px-5 py-5 border-b border-slate-200 dark:border-slate-800">
          <Link href="/" className="flex items-center gap-3 text-right focus:outline-none">
            <img
              src="/pwa-192x192.png"
              alt={SITE_CONFIG.brandName}
              className="w-10 h-10 rounded-xl shrink-0 border border-slate-200/70 dark:border-slate-700"
            />
            <div className="min-w-0">
              <span className="block text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap leading-tight">
                {SITE_CONFIG.brandName}
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {SITE_CONFIG.brandSubtitle}
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="التنقل الرئيسي">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.match(pathname);
            const countText =
              item.key === 'issues' && openIssuesCount > 0
                ? String(openIssuesCount)
                : item.key === 'topics' && topics.length > 0
                ? String(topics.length)
                : null;

            return (
              <Link
                key={item.key}
                href={item.href}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 border ${
                  active
                    ? 'accent-soft'
                    : 'border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {countText && (
                  <span className={`text-xs font-data ${active ? 'accent-text' : 'text-slate-400 dark:text-slate-500'}`}>
                    {countText}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          {!isInstalled && (
            <button
              type="button"
              onClick={openInstallDialog}
              className="accent-btn w-full min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>تثبيت التطبيق</span>
            </button>
          )}
          <div className="text-xs text-slate-500 dark:text-slate-400 px-1">
            <div className="font-medium text-slate-700 dark:text-slate-300">{SITE_CONFIG.inspectorName}</div>
            <div className="mt-0.5">{SITE_CONFIG.facilityName}</div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-950/50 backdrop-blur-xs no-print"
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="قائمة التنقل"
        >
          <aside
            className="fixed inset-y-0 right-0 w-76 max-w-[85vw] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/pwa-192x192.png"
                  alt={SITE_CONFIG.brandName}
                  className="w-9 h-9 rounded-xl shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-base font-bold text-slate-900 dark:text-slate-100 leading-tight">
                    {SITE_CONFIG.brandName}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {SITE_CONFIG.brandSubtitle}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="إغلاق القائمة"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = item.match(pathname);
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`w-full flex items-center gap-3 px-4 py-3 min-h-[48px] rounded-xl text-sm font-medium transition-colors border ${
                      active
                        ? 'accent-soft'
                        : 'border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            {!isInstalled && (
              <div className="p-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    openInstallDialog();
                  }}
                  className="accent-btn w-full min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>تثبيت التطبيق على الجهاز</span>
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:mr-64 print:mr-0">
        {/* Compact Sticky Header */}
        <header className="sticky top-0 z-20 h-14 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-1.5 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="فتح القائمة"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0 text-sm">
              <Link
                href="/"
                className="lg:hidden font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
              >
                {SITE_CONFIG.brandName}
              </Link>
              <span className="lg:hidden text-slate-300 dark:text-slate-700" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {currentNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isInstalled && (
              <button
                type="button"
                onClick={openInstallDialog}
                className="lg:hidden inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium accent-text bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                aria-label="تثبيت التطبيق"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">تثبيت</span>
              </button>
            )}
            <button
              type="button"
              onClick={toggleDarkMode}
              className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              aria-label={darkMode ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
              title={darkMode ? 'الوضع الفاتح' : 'الوضع الداكن'}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 lg:pb-12 print:p-0 print:max-w-full">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (Thumb-Zone Friendly + Safe Area) */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-5 pb-safe no-print"
        aria-label="التنقل السفلي"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname);
          return (
            <Link
              key={item.key}
              href={item.href}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors h-15 ${
                active
                  ? 'accent-text'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {active && (
                <span
                  className="absolute top-0 inset-x-5 h-0.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent-solid)' }}
                  aria-hidden="true"
                />
              )}
              <Icon className="w-[19px] h-[19px] shrink-0" />
              <span className="whitespace-nowrap">{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
