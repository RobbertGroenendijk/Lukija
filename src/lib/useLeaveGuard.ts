import { useCallback, useEffect, useRef, useState } from 'react';
import { setLeaveGuard } from './useHashRoute';

/**
 * Holds the reader back from leaving a page with unsaved changes: links in the app and the back button ask
 * first (TextForm shows a ConfirmDialog), and closing the tab or reloading gets the browser's own warning.
 */
export function useLeaveGuard(dirty: boolean) {
  /** What leaving does, once the reader confirms. Null while nobody is trying to leave. */
  const [leave, setLeave] = useState<(() => void) | null>(null);
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  const allowed = useRef(false);

  useEffect(() => {
    const guarding = () => dirtyRef.current && !allowed.current;
    const here = window.location.href;

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!guarding()) return;
      e.preventDefault();
      e.returnValue = ''; // older browsers
    };

    const onClick = (e: MouseEvent) => {
      if (!guarding() || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      const href = link?.getAttribute('href');
      if (!href || href === window.location.hash) return;
      e.preventDefault();
      setLeave(() => () => {
        window.location.hash = href;
      });
    };

    // The back button has already changed the address: put this page's back and ask.
    setLeaveGuard(() => {
      if (!guarding()) return true;
      history.pushState(null, '', here);
      setLeave(() => () => history.back());
      return false;
    });

    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      setLeaveGuard(null);
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  return {
    /** Set while the reader is being asked whether to leave. */
    asking: leave !== null,
    stay: useCallback(() => setLeave(null), []),
    discard: useCallback(() => {
      allowed.current = true;
      leave?.();
      setLeave(null);
    }, [leave]),
    /** Call before leaving on purpose, e.g. after saving. */
    allowLeave: useCallback(() => {
      allowed.current = true;
    }, []),
  };
}
