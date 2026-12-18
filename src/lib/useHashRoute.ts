import { useEffect, useState } from 'react';
import type { Category } from '../types';

export type Route =
  | { name: 'library'; category: Category | 'all' }
  | { name: 'read'; id: string }
  | { name: 'add' }
  | { name: 'edit'; id: string }
  | { name: 'words'; id: string }
  | { name: 'settings' };

function parse(hash: string): Route {
  const read = hash.match(/^#\/read\/(.+)$/);
  if (read) return { name: 'read', id: decodeURIComponent(read[1]) };
  const edit = hash.match(/^#\/edit\/(.+)$/);
  if (edit) return { name: 'edit', id: decodeURIComponent(edit[1]) };
  const words = hash.match(/^#\/words\/(.+)$/);
  if (words) return { name: 'words', id: decodeURIComponent(words[1]) };
  if (hash === '#/add') return { name: 'add' };
  if (hash === '#/settings') return { name: 'settings' };
  if (hash === '#/stories') return { name: 'library', category: 'story' };
  if (hash === '#/conversations') return { name: 'library', category: 'conversation' };
  return { name: 'library', category: 'all' };
}

/**
 * A page with unsaved changes can hold back a change of address (e.g. the back button). It returns false to stay:
 * the route then doesn't change, and the page puts its own address back.
 */
type LeaveGuard = (event: HashChangeEvent) => boolean;
let leaveGuard: LeaveGuard | null = null;

export function setLeaveGuard(guard: LeaveGuard | null) {
  leaveGuard = guard;
}

/** Minimal hash router, so the browser / Android back button works. */
export function useHashRoute(): [Route, (hash: string) => void] {
  const [route, setRoute] = useState(() => parse(window.location.hash));
  useEffect(() => {
    const onChange = (event: HashChangeEvent) => {
      if (leaveGuard && !leaveGuard(event)) return;
      setRoute(parse(window.location.hash));
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return [route, (hash) => (window.location.hash = hash)];
}
