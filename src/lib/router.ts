import { useSyncExternalStore } from 'react';
const sub = (f: () => void) => { window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); };
export const useRoute = () => useSyncExternalStore(sub, () => location.hash).replace(/^#\/?/, '').split('/');
export function go(path: string, replace = false) {
  if (replace) location.replace(`#/${path}`); else location.hash = `/${path}`;
  window.scrollTo(0, 0);
}
