import { useEffect, useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';
const KEY = 'sdet-study-theme';
const listeners = new Set<() => void>();
const current = () => document.documentElement.dataset.theme as Theme;

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  for (const listener of listeners) listener();
}
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useTheme = () => useSyncExternalStore(subscribe, current);

export function toggleTheme() {
  const theme = current() === 'dark' ? 'light' : 'dark';
  localStorage.setItem(KEY, theme);
  apply(theme);
}

/** Until a theme is picked with the button, follow the system setting. */
export function useSystemTheme() {
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const follow = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem(KEY)) apply(e.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', follow);
    return () => media.removeEventListener('change', follow);
  }, []);
}
