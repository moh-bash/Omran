'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ACCENT_PALETTES, SITE_CONFIG } from '@/src/config/site';
import { INITIAL_ISSUES } from '@/src/data/issues';
import { INITIAL_TOPICS } from '@/src/data/topics';
import type { AccentColorId, IssueRecord, TopicPage } from '@/src/types/qa';
import { idbGet, idbSet } from '@/src/utils/idb';

interface QAStoreContextValue {
  issues: IssueRecord[];
  topics: TopicPage[];
  darkMode: boolean;
  toggleDarkMode: () => void;
  setDarkModeValue: (dark: boolean) => void;
  accentColor: AccentColorId;
  setAccentColor: (color: AccentColorId) => void;
}

const QAStoreContext = createContext<QAStoreContextValue | null>(null);

export function QAStoreProvider({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [accentColor, setAccentColorState] = useState<AccentColorId>('blue');
  const hydratedRef = useRef(false);

  // Hydrate preferences from IndexedDB / localStorage on client mount
  useEffect(() => {
    let active = true;
    try {
      const lsTheme = localStorage.getItem(SITE_CONFIG.themeKey);
      if (lsTheme === 'dark') {
        setDarkMode(true);
        document.documentElement.classList.add('dark');
      } else if (lsTheme === 'light') {
        setDarkMode(false);
        document.documentElement.classList.remove('dark');
      }
      const lsAccent = localStorage.getItem(SITE_CONFIG.accentKey) as AccentColorId | null;
      if (lsAccent && ACCENT_PALETTES.some((p) => p.id === lsAccent)) {
        setAccentColorState(lsAccent);
        document.documentElement.dataset.accent = lsAccent;
      }
    } catch {
      // Ignore storage access errors
    }

    (async () => {
      const savedTheme = await idbGet<boolean>(SITE_CONFIG.themeKey);
      const savedAccent = await idbGet<AccentColorId>(SITE_CONFIG.accentKey);
      if (!active) return;
      if (typeof savedTheme === 'boolean') {
        setDarkMode(savedTheme);
      }
      if (savedAccent && ACCENT_PALETTES.some((p) => p.id === savedAccent)) {
        setAccentColorState(savedAccent);
      }
      hydratedRef.current = true;
    })();

    return () => {
      active = false;
    };
  }, []);

  // Apply & persist dark mode after hydration
  useEffect(() => {
    if (!hydratedRef.current) return;
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    void idbSet(SITE_CONFIG.themeKey, darkMode);
    try {
      localStorage.setItem(SITE_CONFIG.themeKey, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage fallback error
    }
  }, [darkMode]);

  // Apply & persist accent color after hydration
  useEffect(() => {
    if (!hydratedRef.current) return;
    document.documentElement.dataset.accent = accentColor;
    void idbSet(SITE_CONFIG.accentKey, accentColor);
    try {
      localStorage.setItem(SITE_CONFIG.accentKey, accentColor);
    } catch {
      // Ignore storage fallback error
    }
  }, [accentColor]);

  const toggleDarkMode = useCallback(() => {
    hydratedRef.current = true;
    setDarkMode((prev) => !prev);
  }, []);
  const setDarkModeValue = useCallback((dark: boolean) => {
    hydratedRef.current = true;
    setDarkMode(dark);
  }, []);
  const setAccentColor = useCallback((color: AccentColorId) => {
    hydratedRef.current = true;
    setAccentColorState(color);
  }, []);

  const value = useMemo(
    () => ({
      issues: INITIAL_ISSUES,
      topics: INITIAL_TOPICS,
      darkMode,
      toggleDarkMode,
      setDarkModeValue,
      accentColor,
      setAccentColor,
    }),
    [darkMode, toggleDarkMode, setDarkModeValue, accentColor, setAccentColor]
  );

  return <QAStoreContext.Provider value={value}>{children}</QAStoreContext.Provider>;
}

export function useQAStore(): QAStoreContextValue {
  const ctx = useContext(QAStoreContext);
  if (!ctx) {
    throw new Error('useQAStore must be used inside QAStoreProvider');
  }
  return ctx;
}
