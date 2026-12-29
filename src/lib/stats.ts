import { EXAM } from '../data/exam';
import { QUESTIONS } from '../data';
import { addDays, dayKey, type AppState } from './store';

export const pct = (c: number, n: number) => (n ? Math.round((c / n) * 100) : 0);

export function skillStats(st: AppState, skillId: string | null) {
  const qs = QUESTIONS.filter((q) => !skillId || q.category === skillId);
  let answered = 0, n = 0, c = 0, first = 0;
  for (const q of qs) {
    const s = st.q[q.id];
    if (!s) continue;
    answered++; n += s.n; c += s.c; first += s.first;
  }
  return { total: qs.length, answered, n, c, rate: pct(c, n), firstRate: pct(first, answered) };
}

const studied = (st: AppState, k: string) => { const d = st.days[k]; return !!d && (d.n > 0 || d.sec >= 60); };

export function streak(st: AppState): number {
  let d = new Date();
  if (!studied(st, dayKey(d))) d = addDays(d, -1); // 今日まだ学習していなくても昨日までの連続を保つ
  let n = 0;
  while (studied(st, dayKey(d))) { n++; d = addDays(d, -1); }
  return n;
}
export function bestStreak(st: AppState): number {
  let best = 0;
  for (const k of Object.keys(st.days)) {
    const [y, m, dd] = k.split('-').map(Number);
    let d = new Date(y, m - 1, dd);
    if (!studied(st, k) || studied(st, dayKey(addDays(d, -1)))) continue;
    let n = 0;
    while (studied(st, dayKey(d))) { n++; d = addDays(d, 1); }
    best = Math.max(best, n);
  }
  return best;
}
export const studyDays = (st: AppState) => Object.keys(st.days).filter((k) => studied(st, k)).length;
export const totalSec = (st: AppState) => Object.values(st.days).reduce((n, d) => n + d.sec, 0);

export function daysToExam(st: AppState): number | null {
  if (!st.examDate) return null;
  const [y, m, d] = st.examDate.split('-').map(Number);
  const t = new Date();
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())) / 86400000);
}

export interface Badge { id: string; name: string; desc: string; got: boolean }
export function badges(st: AppState): Badge[] {
  const all = skillStats(st, null);
  const best = bestStreak(st);
  const perfect = st.results.some((r) => r.items.length >= EXAM.practiceSize && r.items.every((i) => i.st === 'ok'));
  const b = (id: string, name: string, desc: string, got: boolean): Badge => ({ id, name, desc, got });
  return [
    b('start', 'はじめの一歩', '最初の演習を採点する', all.n > 0),
    b('s3', '3日連続', '3日続けて学習する', best >= 3),
    b('s7', '7日連続', '7日続けて学習する', best >= 7),
    b('q100', '100問突破', '100問に回答する', all.answered >= 100),
    b('all', '全問制覇', '収録問題すべてに回答する', all.total > 0 && all.answered >= all.total),
    b('perfect', 'パーフェクト', '10問以上の演習で全問正解する', perfect),
    b('mock', '模擬試験デビュー', '模擬試験を最後まで受ける', st.results.some((r) => r.kind === 'mock')),
    b('h10', '学習10時間', '累計10時間学習する', totalSec(st) >= 36000),
  ];
}

export function fmtDuration(sec: number): { value: number; unit: string }[] {
  const h = Math.floor(sec / 3600); const m = Math.floor((sec % 3600) / 60);
  return h ? [{ value: h, unit: '時間' }, ...(m ? [{ value: m, unit: '分' }] : [])] : [{ value: m, unit: '分' }];
}
