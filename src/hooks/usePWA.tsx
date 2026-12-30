'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getAllOfflineUrls } from '@/src/lib/pwa';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_STORAGE_KEY = 'tajmee_pwa_dialog_dismissed_v1';

interface PWAContextValue {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isOnline: boolean;
  dialogOpen: boolean;
  swSupported: boolean;
  cacheStatus: 'idle' | 'caching' | 'ready' | 'error';
  cachedCount: number;
  install: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  openInstallDialog: () => void;
  closeInstallDialog: () => void;
  dismissInstallDialog: () => void;
  cacheAllOffline: () => Promise<number>;
}

const PWAContext = createContext<PWAContextValue | null>(null);

function sendSWMessage<T>(
  sw: ServiceWorker,
  message: Record<string, unknown>,
  timeoutMs = 20000
): Promise<T | null> {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(null), timeoutMs);
    channel.port1.onmessage = (evt) => {
      clearTimeout(timer);
      resolve(evt.data as T);
    };
    try {
      sw.postMessage(message, [channel.port2]);
    } catch {
      clearTimeout(timer);
      resolve(null);
    }
  });
}

export function PWAProvider({ children }: { children: React.ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [swSupported, setSwSupported] = useState(false);
  const [cacheStatus, setCacheStatus] = useState<'idle' | 'caching' | 'ready' | 'error'>('idle');
  const [cachedCount, setCachedCount] = useState(0);
  const autoCachedRef = useRef(false);

  const runPrecache = useCallback(async (registration?: ServiceWorkerRegistration | null) => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return 0;
    setCacheStatus('caching');
    try {
      const reg = registration ?? (await navigator.serviceWorker.ready);
      const sw = reg.active ?? navigator.serviceWorker.controller;
      if (!sw) {
        setCacheStatus('idle');
        return 0;
      }
      const urls = getAllOfflineUrls();
      const result = await sendSWMessage<{ ok: boolean; totalCached?: number }>(
        sw,
        { type: 'PRECACHE_ROUTES', urls },
        35000
      );
      if (result?.ok) {
        const count = result.totalCached ?? urls.length;
        setCachedCount(count);
        setCacheStatus('ready');
        return count;
      }
      setCacheStatus('error');
      return 0;
    } catch {
      setCacheStatus('error');
      return 0;
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua) && !/windows phone/.test(ua));
    setIsOnline(navigator.onLine);
    setSwSupported('serviceWorker' in navigator);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setDialogOpen(false);
      try {
        localStorage.setItem(DISMISS_STORAGE_KEY, 'installed');
      } catch {
        // Ignore storage restrictions
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Show first-visit install dialog once after initial paint if not already installed
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (!standalone) {
      let dismissed = false;
      try {
        dismissed = Boolean(localStorage.getItem(DISMISS_STORAGE_KEY));
      } catch {
        dismissed = false;
      }
      if (!dismissed) {
        timer = setTimeout(() => {
          setDialogOpen(true);
        }, 1200);
      }
    }

    // Register Service Worker and quietly cache all pages/images for offline use
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then(async (reg) => {
          const readyReg = await navigator.serviceWorker.ready;
          const sw = readyReg.active ?? reg.active ?? navigator.serviceWorker.controller;
          if (sw) {
            const info = await sendSWMessage<{ ok: boolean; totalCached?: number }>(
              sw,
              { type: 'GET_CACHE_COUNT' },
              5000
            );
            if (info?.totalCached) {
              setCachedCount(info.totalCached);
              setCacheStatus('ready');
            }
          }
          if (!autoCachedRef.current && navigator.onLine) {
            autoCachedRef.current = true;
            setTimeout(() => {
              void runPrecache(readyReg);
            }, 2500);
          }
        })
        .catch(() => {
          // Service worker registration skipped if blocked in restricted context
        });
    }

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [runPrecache]);

  const install = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredPrompt) return 'unavailable';
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setDialogOpen(false);
      try {
        localStorage.setItem(DISMISS_STORAGE_KEY, 'installed');
      } catch {
        // Ignore
      }
    }
    return outcome;
  }, [deferredPrompt]);

  const openInstallDialog = useCallback(() => setDialogOpen(true), []);
  const closeInstallDialog = useCallback(() => setDialogOpen(false), []);
  const dismissInstallDialog = useCallback(() => {
    setDialogOpen(false);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, 'dismissed');
    } catch {
      // Ignore
    }
  }, []);

  const cacheAllOffline = useCallback(async () => {
    return runPrecache();
  }, [runPrecache]);

  const value = useMemo<PWAContextValue>(
    () => ({
      isInstallable: Boolean(deferredPrompt),
      isInstalled,
      isIOS,
      isOnline,
      dialogOpen,
      swSupported,
      cacheStatus,
      cachedCount,
      install,
      openInstallDialog,
      closeInstallDialog,
      dismissInstallDialog,
      cacheAllOffline,
    }),
    [
      deferredPrompt,
      isInstalled,
      isIOS,
      isOnline,
      dialogOpen,
      swSupported,
      cacheStatus,
      cachedCount,
      install,
      openInstallDialog,
      closeInstallDialog,
      dismissInstallDialog,
      cacheAllOffline,
    ]
  );

  return <PWAContext.Provider value={value}>{children}</PWAContext.Provider>;
}

export function usePWA(): PWAContextValue {
  const ctx = useContext(PWAContext);
  if (!ctx) {
    throw new Error('usePWA must be used inside PWAProvider');
  }
  return ctx;
}
