'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_ISSUES } from '@/src/data/issues';
import { INITIAL_TOPICS } from '@/src/data/topics';
import { getAllOfflineUrls } from '@/src/lib/pwa';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface VersionManifest {
  version: string;
  updatedAt?: string;
  summary?: string;
  latestRoute?: string;
}

interface SeenSnapshot {
  version?: string;
  issueIds: string[];
  topicIds: string[];
}

export interface UpdateNotice {
  kind: 'sw_update' | 'new_content' | 'offline_updated';
  title: string;
  message: string;
  href?: string;
  actionLabel?: string;
}

export type UpdateCheckResult = 'up_to_date' | 'update_found' | 'offline' | 'error';

const DISMISS_STORAGE_KEY = 'tajmee_pwa_dialog_dismissed_v1';
const SEEN_SNAPSHOT_KEY = 'tajmee_seen_snapshot_v1';
const DISMISSED_UPDATE_SESSION_KEY = 'tajmee_sw_update_dismissed_v1';
const AUTO_CHECK_COOLDOWN_MS = 60_000;

function isUpdateDismissedInSession(version?: string): boolean {
  try {
    const val = sessionStorage.getItem(DISMISSED_UPDATE_SESSION_KEY);
    if (!val) return false;
    if (version && val !== 'waiting' && val !== 'applying' && val !== version) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function markUpdateDismissedInSession(value: string): void {
  try {
    sessionStorage.setItem(DISMISSED_UPDATE_SESSION_KEY, value);
  } catch {
    // Ignore storage restrictions
  }
}

function clearUpdateDismissedInSession(): void {
  try {
    sessionStorage.removeItem(DISMISSED_UPDATE_SESSION_KEY);
  } catch {
    // Ignore storage restrictions
  }
}

interface PWAContextValue {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isOnline: boolean;
  dialogOpen: boolean;
  swSupported: boolean;
  cacheStatus: 'idle' | 'caching' | 'ready' | 'error';
  cachedCount: number;
  updateNotice: UpdateNotice | null;
  checkingUpdate: boolean;
  updateCheckResult: UpdateCheckResult | null;
  contentVersion: string | null;
  install: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  openInstallDialog: () => void;
  closeInstallDialog: () => void;
  dismissInstallDialog: () => void;
  cacheAllOffline: () => Promise<number>;
  checkForUpdates: (manual?: boolean) => Promise<UpdateCheckResult>;
  applyUpdate: () => Promise<void>;
  dismissUpdateNotice: () => void;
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

function readSeenSnapshot(): SeenSnapshot | null {
  try {
    const raw = localStorage.getItem(SEEN_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SeenSnapshot>;
    if (!Array.isArray(parsed.issueIds) || !Array.isArray(parsed.topicIds)) return null;
    return {
      version: typeof parsed.version === 'string' ? parsed.version : undefined,
      issueIds: parsed.issueIds,
      topicIds: parsed.topicIds,
    };
  } catch {
    return null;
  }
}

function writeSeenSnapshot(snapshot: SeenSnapshot): void {
  try {
    localStorage.setItem(SEEN_SNAPSHOT_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage restrictions
  }
}

function buildCurrentSnapshot(version?: string): SeenSnapshot {
  return {
    version,
    issueIds: INITIAL_ISSUES.map((i) => i.id),
    topicIds: INITIAL_TOPICS.map((t) => t.id),
  };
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
  const [updateNotice, setUpdateNotice] = useState<UpdateNotice | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateCheckResult, setUpdateCheckResult] = useState<UpdateCheckResult | null>(null);
  const [contentVersion, setContentVersion] = useState<string | null>(null);

  const autoCachedRef = useRef(false);
  const waitingSWRef = useRef<ServiceWorker | null>(null);
  const regRef = useRef<ServiceWorkerRegistration | null>(null);
  const latestVersionRef = useRef<string | undefined>(undefined);
  const lastCheckTsRef = useRef(0);
  const offlineToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const updateNoticeRef = useRef<UpdateNotice | null>(null);
  const swDismissedRef = useRef(false);
  const listenerRegisteredRef = useRef(false);

  useEffect(() => {
    updateNoticeRef.current = updateNotice;
  }, [updateNotice]);

  const showOfflineUpdatedToast = useCallback((count: number) => {
    setUpdateNotice({
      kind: 'offline_updated',
      title: 'تم تحديث النسخة المحفوظة',
      message: `تم حفظ ${count} صفحة وصورة للعمل بدون إنترنت.`,
    });
    if (offlineToastTimerRef.current) clearTimeout(offlineToastTimerRef.current);
    offlineToastTimerRef.current = setTimeout(() => {
      setUpdateNotice((prev) => (prev?.kind === 'offline_updated' ? null : prev));
    }, 5500);
  }, []);

  const runPrecache = useCallback(
    async (registration?: ServiceWorkerRegistration | null, notifyWhenDone = false) => {
      if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return 0;
      setCacheStatus('caching');
      try {
        const reg = registration ?? regRef.current ?? (await navigator.serviceWorker.ready);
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
          if (notifyWhenDone) {
            showOfflineUpdatedToast(count);
          }
          return count;
        }
        setCacheStatus('error');
        return 0;
      } catch {
        setCacheStatus('error');
        return 0;
      }
    },
    [showOfflineUpdatedToast]
  );

  const checkContentChanges = useCallback(async (manual = false): Promise<boolean> => {
    const seen = readSeenSnapshot();

    // Check newly added issues or topics in the loaded app bundle first
    if (seen) {
      const seenIssueSet = new Set(seen.issueIds);
      const seenTopicSet = new Set(seen.topicIds);
      const newIssues = INITIAL_ISSUES.filter((i) => !seenIssueSet.has(i.id));
      const newTopics = INITIAL_TOPICS.filter((t) => !seenTopicSet.has(t.id));

      if (newIssues.length > 0 || newTopics.length > 0) {
        const latestTopic = newTopics[newTopics.length - 1];
        const latestIssue = newIssues[newIssues.length - 1];
        const totalNew = newIssues.length + newTopics.length;
        const message =
          totalNew === 1
            ? latestTopic
              ? `تمت إضافة موضوع جديد: ${latestTopic.title}`
              : `تمت إضافة مشكلة جديدة: ${latestIssue.title}`
            : `تمت إضافة ${newIssues.length > 0 ? `${newIssues.length} مشاكل` : ''}${
                newIssues.length > 0 && newTopics.length > 0 ? ' و' : ''
              }${newTopics.length > 0 ? `${newTopics.length} موضوع جديد` : ''}.`;

        setUpdateNotice({
          kind: 'new_content',
          title: 'محتوى جديد متوفر',
          message,
          href: latestTopic ? `/topics/${latestTopic.slug}` : `/issues/${latestIssue.id}`,
          actionLabel: 'عرض الجديد',
        });
        return true;
      }
    }

    // Fetch /version.json directly from the network to detect newer deployed updates
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const manifest = (await res.json()) as VersionManifest;
          if (manifest?.version) {
            latestVersionRef.current = manifest.version;
            setContentVersion(manifest.version);

            if (!seen) {
              // First visit: silently record current baseline so user isn't alerted immediately
              writeSeenSnapshot(buildCurrentSnapshot(manifest.version));
              return false;
            }

            if (seen.version && seen.version !== manifest.version) {
              if (manual || (!swDismissedRef.current && !isUpdateDismissedInSession(manifest.version))) {
                setUpdateNotice({
                  kind: 'sw_update',
                  title: 'يتوفر تحديث جديد للموقع',
                  message: manifest.summary || 'تم إضافة محتوى أو تحسينات جديدة. اضغط لتحديث النسخة.',
                  href: manifest.latestRoute,
                  actionLabel: 'تحديث الآن',
                });
                return true;
              }
              return false;
            }

            if (!seen.version && !manual) {
              writeSeenSnapshot(buildCurrentSnapshot(manifest.version));
            }
          }
        }
      } catch {
        // Ignore version fetch errors when offline or temporarily unreachable
      }
    } else if (!seen) {
      writeSeenSnapshot(buildCurrentSnapshot());
    }

    return false;
  }, []);

  const checkForUpdates = useCallback(
    async (manual = false): Promise<UpdateCheckResult> => {
      const now = Date.now();
      if (!manual && now - lastCheckTsRef.current < AUTO_CHECK_COOLDOWN_MS) {
        return updateNoticeRef.current ? 'update_found' : 'up_to_date';
      }
      lastCheckTsRef.current = now;

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        if (manual) setUpdateCheckResult('offline');
        return 'offline';
      }

      if (manual) {
        swDismissedRef.current = false;
        clearUpdateDismissedInSession();
        setCheckingUpdate(true);
        setUpdateCheckResult(null);
      }

      try {
        let found = false;

        if (regRef.current) {
          await regRef.current.update().catch(() => {});
          if (
            regRef.current.waiting &&
            navigator.serviceWorker.controller &&
            (manual || (!swDismissedRef.current && !isUpdateDismissedInSession(latestVersionRef.current)))
          ) {
            waitingSWRef.current = regRef.current.waiting;
            setUpdateNotice({
              kind: 'sw_update',
              title: 'يتوفر تحديث جديد للتطبيق',
              message: 'اضغط "تحديث الآن" لتحميل آخر التقارير والتعديلات وحفظها أوفلاين.',
              actionLabel: 'تحديث الآن',
            });
            found = true;
          }
        }

        if (!found) {
          found = await checkContentChanges(manual);
        }

        const result: UpdateCheckResult = found ? 'update_found' : 'up_to_date';
        if (manual) setUpdateCheckResult(result);
        return result;
      } catch {
        if (manual) setUpdateCheckResult('error');
        return 'error';
      } finally {
        if (manual) setCheckingUpdate(false);
      }
    },
    [checkContentChanges]
  );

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

    const handleOnline = () => {
      setIsOnline(true);
      void checkForUpdates(false);
    };
    const handleOffline = () => setIsOnline(false);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        void checkForUpdates(false);
      }
    };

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
    document.addEventListener('visibilitychange', handleVisibility);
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

    // Check for newly added content / site version shortly after hydration
    const contentCheckTimer = setTimeout(() => {
      void checkContentChanges(false);
    }, 1600);

    // Register Service Worker, watch for waiting updates, and cache all pages/images offline
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then(async (reg) => {
          regRef.current = reg;

          // Watch for an already-waiting updated Service Worker
          if (
            reg.waiting &&
            navigator.serviceWorker.controller &&
            !swDismissedRef.current &&
            !isUpdateDismissedInSession(latestVersionRef.current)
          ) {
            waitingSWRef.current = reg.waiting;
            setUpdateNotice({
              kind: 'sw_update',
              title: 'يتوفر تحديث جديد للتطبيق',
              message: 'اضغط "تحديث الآن" لتحميل آخر التقارير والتعديلات وحفظها أوفلاين.',
              actionLabel: 'تحديث الآن',
            });
          }

          // Watch for future Service Worker updates installing in the background (attach once)
          if (!listenerRegisteredRef.current) {
            listenerRegisteredRef.current = true;
            reg.addEventListener('updatefound', () => {
              const installing = reg.installing;
              if (!installing) return;
              installing.addEventListener('statechange', () => {
                if (
                  installing.state === 'installed' &&
                  navigator.serviceWorker.controller &&
                  !swDismissedRef.current &&
                  !isUpdateDismissedInSession(latestVersionRef.current)
                ) {
                  waitingSWRef.current = installing;
                  setUpdateNotice({
                    kind: 'sw_update',
                    title: 'يتوفر تحديث جديد للتطبيق',
                    message: 'اضغط "تحديث الآن" لتحميل آخر التقارير والتعديلات وحفظها أوفلاين.',
                    actionLabel: 'تحديث الآن',
                  });
                }
              });
            });
          }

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
              void runPrecache(readyReg, false);
            }, 2500);
          }
        })
        .catch(() => {
          // Service worker registration skipped if blocked in restricted context
        });
    }

    return () => {
      if (timer) clearTimeout(timer);
      if (offlineToastTimerRef.current) clearTimeout(offlineToastTimerRef.current);
      clearTimeout(contentCheckTimer);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [checkContentChanges, checkForUpdates, runPrecache]);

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
    const count = await runPrecache(undefined, true);
    writeSeenSnapshot(buildCurrentSnapshot(latestVersionRef.current));
    return count;
  }, [runPrecache]);

  const dismissUpdateNotice = useCallback(() => {
    swDismissedRef.current = true;
    markUpdateDismissedInSession(latestVersionRef.current || 'waiting');
    writeSeenSnapshot(buildCurrentSnapshot(latestVersionRef.current));
    setUpdateNotice(null);
  }, []);

  const applyUpdate = useCallback(async () => {
    swDismissedRef.current = true;
    markUpdateDismissedInSession(latestVersionRef.current || 'applying');
    writeSeenSnapshot(buildCurrentSnapshot(latestVersionRef.current));
    setUpdateNotice(null);

    if (waitingSWRef.current) {
      const targetSW = waitingSWRef.current;
      waitingSWRef.current = null;
      let reloaded = false;
      const reloadOnce = () => {
        if (reloaded) return;
        reloaded = true;
        window.location.reload();
      };
      navigator.serviceWorker?.addEventListener('controllerchange', reloadOnce, { once: true });
      try {
        targetSW.postMessage({ type: 'SKIP_WAITING' });
      } catch {
        reloadOnce();
        return;
      }
      setTimeout(reloadOnce, 1200);
      return;
    }

    await runPrecache(undefined, false);
    window.location.reload();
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
      updateNotice,
      checkingUpdate,
      updateCheckResult,
      contentVersion,
      install,
      openInstallDialog,
      closeInstallDialog,
      dismissInstallDialog,
      cacheAllOffline,
      checkForUpdates,
      applyUpdate,
      dismissUpdateNotice,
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
      updateNotice,
      checkingUpdate,
      updateCheckResult,
      contentVersion,
      install,
      openInstallDialog,
      closeInstallDialog,
      dismissInstallDialog,
      cacheAllOffline,
      checkForUpdates,
      applyUpdate,
      dismissUpdateNotice,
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
