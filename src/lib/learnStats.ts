import { FIELDS, LESSONS, LESSON_MAP, lessonsOf } from '../data/learn';
import type { Lesson } from '../data/learn/types';
import { PASS_RATE, type LearnState, type LessonStat } from './learnStore';

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
export type Status = 'none' | 'doing' | 'done';
export const STATUS: Record<Status, string> = { none: '未学習', doing: '学習中', done: '学習済み' };
export const statusOf = (s?: LessonStat): Status => s?.st ?? 'none';
export const checkRate = (s?: LessonStat) => (s?.check ? pct(s.check.last, s.check.total) : null);
/** 直近の理解度チェックが合格の目安に届いていない */
export const needsReview = (s?: LessonStat) => { const r = checkRate(s); return r !== null && r < PASS_RATE; };

function sum(ls: Lesson[], st: LearnState) {
  const done = ls.filter((l) => st.lessons[l.id]?.st === 'done').length;
  const checks = ls.flatMap((l) => st.lessons[l.id]?.check ?? []);
  return { total: ls.length, done, pct: pct(done, ls.length), checked: checks.length, rate: pct(checks.reduce((a, c) => a + c.last, 0), checks.reduce((a, c) => a + c.total, 0)) };
}
export function learnSummary(st: LearnState) {
  const recent = Object.entries(st.lessons).filter(([id]) => LESSON_MAP[id]).sort((a, b) => b[1].at - a[1].at).slice(0, 3).map(([id]) => LESSON_MAP[id]);
  return { ...sum(LESSONS, st), recent, fields: FIELDS.map((f) => ({ ...f, ...sum(lessonsOf(f.id), st) })) };
}
export const fieldSummary = (st: LearnState, field: string) => sum(lessonsOf(field), st);
export const fmtDay = (t: number) => { const d = new Date(t); return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`; };
