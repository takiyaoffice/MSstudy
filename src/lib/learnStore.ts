import { useSyncExternalStore } from 'react';

/** 基礎学習の進捗。問題演習の履歴(sc401-master)とは別のキーで管理し、互いに影響させない */
export interface CheckStat { tries: number; last: number; best: number; total: number; at: number }
export interface LessonStat { st: 'doing' | 'done'; at: number; check?: CheckStat }
export interface LearnState { v: 1; lessons: Record<string, LessonStat> }

const KEY = 'sc401-learn';
/** この割合に届かないときに復習を勧める(先へ進むことは妨げない) */
export const PASS_RATE = 70;
const empty = (): LearnState => ({ v: 1, lessons: {} });
function load(): LearnState {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (raw?.v === 1) return { ...empty(), ...raw };
  } catch { /* 壊れたデータは初期値で開始 */ }
  return empty();
}
let state = load();
let failed = false;
const subs = new Set<() => void>();
const get = () => state;
export const isLearnSaveFailed = () => failed;
function set(next: LearnState) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); failed = false; } catch { failed = true; }
  subs.forEach((f) => f());
}
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useLearn = () => useSyncExternalStore(subscribe, get);
window.addEventListener('storage', (e) => { if (e.key === KEY) { state = load(); subs.forEach((f) => f()); } });

const patch = (id: string, p: Partial<LessonStat>) =>
  set({ ...state, lessons: { ...state.lessons, [id]: { ...(state.lessons[id] ?? { st: 'doing' }), ...p, at: Date.now() } } });
export const openLesson = (id: string) => patch(id, {});
export const setDone = (id: string, done: boolean) => patch(id, { st: done ? 'done' : 'doing' });
export function saveCheck(id: string, right: number, total: number) {
  const p = state.lessons[id]?.check;
  patch(id, { st: 'done', check: { tries: (p?.tries ?? 0) + 1, last: right, best: Math.max(right, p?.total === total ? p.best : 0), total, at: Date.now() } });
}
export const resetLearn = () => set(empty());
