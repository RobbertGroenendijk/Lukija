import type { ReactNode } from 'react';

/** Back button, page name and any actions for the page (children), at the top of pages opened from another page. */
export function BackBar({ href, title, children }: { href: string; title: string; children?: ReactNode }) {
  return (
    <div className="back-bar">
      <a className="icon-button" href={href} aria-label="Back" title="Back">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="m14.500 5-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
      <span className="back-bar-title">{title}</span>
      {children}
    </div>
  );
}
