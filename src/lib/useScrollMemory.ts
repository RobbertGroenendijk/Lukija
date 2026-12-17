import { useEffect, useLayoutEffect, useRef } from 'react';

const positions = new Map<string, number>();

/**
 * Pages open at the top, except lists (keepPosition): those return to where
 * the reader left them, so a long library doesn't have to be scrolled again.
 */
export function useScrollMemory(page: string, keepPosition: boolean) {
  const current = useRef(page);

  useEffect(() => {
    // Otherwise the browser also moves the page when going back.
    window.history.scrollRestoration = 'manual';
    const onScroll = () => positions.set(current.current, window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    if (current.current === page) return;
    current.current = page;
    window.scrollTo(0, keepPosition ? positions.get(page) ?? 0 : 0);
  }, [page, keepPosition]);
}
