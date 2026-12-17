import type { ReactNode } from 'react';
import type { Route } from '../lib/useHashRoute';
import { settingsIcon } from './icons';

const ITEMS: { href: string; label: string; isActive: (r: Route) => boolean; icon: ReactNode }[] = [
  {
    href: '#/',
    label: 'Home',
    isActive: (r) => r.name === 'library' && r.category === 'all',
    icon: <path d="M10.6 3.2a2.2 2.2 0 0 1 2.8 0l6 4.9A2.2 2.2 0 0 1 20.2 9.8V18a2.8 2.8 0 0 1-2.8 2.8h-2.6v-4.6a2.8 2.8 0 0 0-5.6 0v4.6H6.6A2.8 2.8 0 0 1 3.8 18V9.8c0-.7.3-1.3.8-1.7Z" />,
  },
  {
    href: '#/stories',
    label: 'Stories',
    isActive: (r) => r.name === 'library' && r.category === 'story',
    icon: <path d="M11.2 6.3C8.800 4.700 5.900 4.200 3.300 4.600a1 1 0 0 0-.8 1v11.900a1 1 0 0 0 1.100 1c2.700-.3 5.300.2 7.600 1.700Zm1.600 0c2.400-1.600 5.300-2.100 7.900-1.700a1 1 0 0 1 .8 1v11.900a1 1 0 0 1-1.100 1c-2.700-.3-5.300.2-7.600 1.700Z" />,
  },
  {
    href: '#/conversations',
    label: 'Conversations',
    isActive: (r) => r.name === 'library' && r.category === 'conversation',
    icon: <path d="M6 3.500h12A3.200 3.200 0 0 1 21.200 6.700v7.600a3.200 3.200 0 0 1-3.200 3.200h-5.400l-4.300 3.400a.8.8 0 0 1-1.300-.6v-2.800H6a3.200 3.200 0 0 1-3.200-3.200V6.700A3.200 3.200 0 0 1 6 3.500Z" />,
  },
  {
    href: '#/add',
    label: 'Add text',
    isActive: (r) => r.name === 'add',
    icon: <path fillRule="evenodd" d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm4 4.800V11H7.800a1 1 0 0 0 0 2H11v3.200a1 1 0 0 0 2 0V13h3.200a1 1 0 0 0 0-2H13V7.800a1 1 0 0 0-2 0Z" />,
  },
  {
    href: '#/settings',
    label: 'Settings',
    isActive: (r) => r.name === 'settings',
    icon: settingsIcon,
  },
];

/** Main navigation: tabs at the bottom of the screen. */
export function NavBar({ route }: { route: Route }) {
  return (
    <nav className="nav" aria-label="Main">
      {ITEMS.map((item) => {
        const active = item.isActive(route);
        return (
          <a key={item.href} href={item.href} className={active ? 'nav-item active' : 'nav-item'} aria-current={active ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">{item.icon}</svg>
            <span>{item.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
