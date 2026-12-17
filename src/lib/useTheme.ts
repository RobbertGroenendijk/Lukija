import { useEffect, useState } from 'react';
import { useStoredState } from './useStoredState';

export type Theme = 'light' | 'dark';
/** 'system' follows the device. */
export type ThemeChoice = Theme | 'system';

/** Same key as the inline script in index.html, which applies the theme before the app loads. */
const STORAGE_KEY = 'lukija.theme';
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

/**
 * Light / dark mode. Until the user picks one, the theme follows the system
 * setting (and changes along with it); after that, their choice is remembered.
 */
export function useTheme(): { choice: ThemeChoice; setChoice: (choice: ThemeChoice) => void } {
  const [choice, setChoice] = useStoredState<Theme | null>(STORAGE_KEY, null);
  const [systemTheme, setSystemTheme] = useState<Theme>(darkQuery.matches ? 'dark' : 'light');

  useEffect(() => {
    const onChange = (e: MediaQueryListEvent) => setSystemTheme(e.matches ? 'dark' : 'light');
    darkQuery.addEventListener('change', onChange);
    return () => darkQuery.removeEventListener('change', onChange);
  }, []);

  const theme = choice ?? systemTheme;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    // Match the mobile browser bar to the page.
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#1e1e1e' : '#ffffff');
  }, [theme]);

  return { choice: choice ?? 'system', setChoice: (c) => setChoice(c === 'system' ? null : c) };
}
