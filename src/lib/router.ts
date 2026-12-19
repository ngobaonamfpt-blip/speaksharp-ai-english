import { NavTab } from '../types';

export const TAB_PATHS: Record<NavTab, string> = {
  home: '/',
  learn: '/lo-trinh',
  arena: '/phong-luyen',
  world: '/the-gioi-3d',
  topics: '/chu-de',
  pricing: '/cua-hang',
  dashboard: '/truong-hoc',
  profile: '/ho-so',
};

export const TAB_TITLES: Record<NavTab, string> = {
  home: 'SpeakSharp – Luyện nói & phản biện tiếng Anh AI',
  learn: 'Lộ trình học | SpeakSharp',
  arena: 'Phòng luyện nói & quiz AI | SpeakSharp',
  world: 'Thế giới 3D | SpeakSharp',
  topics: 'Thư viện chủ đề | SpeakSharp',
  pricing: 'Cửa hàng & gói học | SpeakSharp',
  dashboard: 'Trường học (Demo B2B) | SpeakSharp',
  profile: 'Hồ sơ học viên | SpeakSharp',
};

function normalizePath(pathname: string): string {
  let p = (pathname || '/').split('?')[0].split('#')[0];
  if (!p.startsWith('/')) p = `/${p}`;
  if (p.length > 1) p = p.replace(/\/+$/, '');
  return p || '/';
}

const PATH_TO_TAB: Record<string, NavTab> = Object.entries(TAB_PATHS).reduce(
  (acc, [tab, path]) => {
    acc[path] = tab as NavTab;
    return acc;
  },
  {} as Record<string, NavTab>
);

// Friendly aliases so old/shared links still open the right page.
Object.assign(PATH_TO_TAB, {
  '/learn': 'learn',
  '/practice': 'arena',
  '/arena': 'arena',
  '/world': 'world',
  '/topics': 'topics',
  '/pricing': 'pricing',
  '/shop': 'pricing',
  '/profile': 'profile',
  '/dashboard': 'dashboard',
  '/school': 'dashboard',
});

export function tabFromPath(pathname: string): NavTab | null {
  return PATH_TO_TAB[normalizePath(pathname)] ?? null;
}

export function pathForTab(tab: NavTab): string {
  return TAB_PATHS[tab] || '/';
}
