'use client';

import { useCallback, useSyncExternalStore } from 'react';

const subscribeTheme = (callback) => {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });
  return () => observer.disconnect();
};

const getThemeSnapshot = () => document.documentElement.classList.contains('dark');
const getServerThemeSnapshot = () => undefined;

/**
 * Shared dark/light theme hook synced with the document .dark class and localStorage.
 */
export function useTheme() {
  const isDark = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);

  const toggleTheme = useCallback(() => {
    const newDark = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', newDark);
    try {
      localStorage.setItem('dubflow-theme', newDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors (e.g., restricted browsing contexts).
    }
  }, []);

  return { isDark, toggleTheme };
}
