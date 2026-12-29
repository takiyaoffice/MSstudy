import { useSyncExternalStore } from 'react';
const sub = (f: () => void) => { window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); };
export const useRoute = () => useSyncExternalStore(sub, () => location.hash).replace(/^#\/?/, '').split('/');

/** 履歴の深さは history.state に、離れたときの縦位置は pos に残す。用語を見た後に教材の同じ場所へ戻すために使う */
const depth = () => (history.state?.d as number | undefined) ?? 0;
const pos = new Map<number, number>();
export function go(path: string, replace = false) {
  const next = `#/${path}`;
  if (location.hash !== next) {
    const d = depth();
    if (replace) location.replace(next); else { pos.set(d, window.scrollY); location.hash = next; }
    history.replaceState({ d: replace ? d : d + 1 }, '');
  }
  window.scrollTo(0, 0);
}
/** 直前の画面へ、離れたときの位置で戻る。直接開いた場合は fallback へ移動する */
export function back(fallback: string) {
  const d = depth();
  if (d <= 0) { go(fallback, true); return; }
  window.addEventListener('hashchange', () => { const y = pos.get(d - 1) ?? 0; requestAnimationFrame(() => window.scrollTo(0, y)); }, { once: true });
  history.back();
}
