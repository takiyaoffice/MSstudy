import { useSyncExternalStore } from 'react';
import type { Answer } from '../data/types';

export interface QStat { n: number; c: number; first: 0 | 1; last: 0 | 1; at: number; a?: Answer; seed?: string }
export interface DayStat { sec: number; n: number; c: number; h: Record<string, [sec: number, n: number, c: number]> }
export interface Session {
  kind: 'practice' | 'mock'; title: string; ids: string[]; answers: Record<string, Answer>;
  idx: number; seed: string; startedAt: number; endAt?: number; sec: number;
}
export interface ResultItem { id: string; a?: Answer; score: number; st: 'ok' | 'ng' | 'na' }
export interface Result { id: string; kind: Session['kind']; title: string; at: number; sec: number; seed: string; items: ResultItem[] }
export type Theme = 'system' | 'light' | 'dark';
export interface AppState {
  v: 1;
  examDate: string | null;
  settings: { shuffle: boolean; sound: boolean; theme: Theme };
  q: Record<string, QStat>;
  bookmarks: string[];
  days: Record<string, DayStat>;
  practice: Session | null;
  mock: Session | null;
  results: Result[];
}

const KEY = 'sc401-master';
const MAX_RESULTS = 100;
export const emptyState = (): AppState => ({
  v: 1, examDate: null, settings: { shuffle: true, sound: true, theme: 'system' },
  q: {}, bookmarks: [], days: {}, practice: null, mock: null, results: [],
});

function load(): AppState {
  const base = emptyState();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (raw?.v === 1) return { ...base, ...raw, settings: { ...base.settings, ...raw.settings } };
  } catch { /* 壊れたデータは初期値で開始 */ }
  return base;
}

let state = load();
let saveFailed = false;
const subs = new Set<() => void>();
export const getState = () => state;
export const isSaveFailed = () => saveFailed;
export function setState(fn: (s: AppState) => AppState) {
  state = fn(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); saveFailed = false; } catch { saveFailed = true; }
  subs.forEach((f) => f());
}
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useStore = () => useSyncExternalStore(subscribe, getState);
// 別タブで更新された内容を取り込み、古い状態での上書きを防ぐ
window.addEventListener('storage', (e) => { if (e.key === KEY) { state = load(); subs.forEach((f) => f()); } });

export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export const parseDay = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

function addToDay(days: AppState['days'], sec: number, n: number, c: number): AppState['days'] {
  const now = new Date();
  const k = dayKey(now); const h = String(now.getHours());
  const d = days[k] ?? { sec: 0, n: 0, c: 0, h: {} };
  const o = d.h[h] ?? [0, 0, 0];
  return { ...days, [k]: { sec: d.sec + sec, n: d.n + n, c: d.c + c, h: { ...d.h, [h]: [o[0] + sec, o[1] + n, o[2] + c] } } };
}

export function addStudyTime(sec: number, kind?: Session['kind']) {
  setState((s) => {
    const cur = kind && s[kind];
    return { ...s, days: addToDay(s.days, sec, 0, 0), ...(kind && cur ? { [kind]: { ...cur, sec: cur.sec + sec } } : {}) };
  });
}

/** 採点結果を履歴へ反映し、セッションを閉じる。未回答は回答履歴に数えない */
export function commitResult(kind: Session['kind'], items: ResultItem[]): string | null {
  const ses = state[kind];
  if (!ses) return null;
  const now = Date.now();
  const id = now.toString(36);
  setState((s) => {
    const q = { ...s.q };
    let n = 0; let c = 0;
    for (const it of items) {
      if (it.st === 'na') continue;
      const ok = it.st === 'ok' ? 1 : 0;
      const p = q[it.id];
      q[it.id] = { n: (p?.n ?? 0) + 1, c: (p?.c ?? 0) + ok, first: p ? p.first : ok, last: ok, at: now, a: it.a, seed: ses.seed };
      n++; c += ok;
    }
    const r: Result = { id, kind, title: ses.title, at: now, sec: ses.sec, seed: ses.seed, items };
    return { ...s, q, days: n ? addToDay(s.days, 0, n, c) : s.days, [kind]: null, results: [r, ...s.results].slice(0, MAX_RESULTS) };
  });
  return id;
}

export const toggleBookmark = (id: string) =>
  setState((s) => ({ ...s, bookmarks: s.bookmarks.includes(id) ? s.bookmarks.filter((b) => b !== id) : [id, ...s.bookmarks] }));
export const patchSession = (kind: Session['kind'], fn: (s: Session) => Session) =>
  setState((s) => { const cur = s[kind]; return cur ? { ...s, [kind]: fn(cur) } : s; });
