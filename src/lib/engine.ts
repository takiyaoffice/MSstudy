import type { Answer, Question } from '../data/types';
import { EXAM } from '../data/exam';
import { QUESTIONS, QUESTION_MAP } from '../data';
import type { AppState, ResultItem, Session } from './store';

export type OrderMode = 'unanswered' | 'wrong' | 'random';
export const ORDER_LABEL: Record<OrderMode, string> = { unanswered: '未回答問題', wrong: '間違えた問題', random: 'ランダム' };

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
/** seed が同じなら必ず同じ並びになるシャッフル(途中再開・解説でも並びを保つ) */
export function seeded<T>(list: readonly T[], seed: string): T[] {
  let a = hash(seed);
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function isAnswered(q: Question, a: Answer | undefined): boolean {
  if (!a) return false;
  if (q.type === 'drag-and-drop') return !Array.isArray(a) && q.items.every((i) => a[i.id]);
  return Array.isArray(a) && a.length > 0;
}

/** 0〜1。1 のときだけ正解。部分点は partial: true の問題だけ */
export function score(q: Question, a: Answer | undefined): number {
  if (!a || !isAnswered(q, a)) return 0;
  if (q.type === 'drag-and-drop') {
    const m = a as Record<string, string>;
    const hit = q.items.filter((i) => m[i.id] === q.correctMatches[i.id]).length;
    return hit === q.items.length ? 1 : q.partial ? hit / q.items.length : 0;
  }
  const sel = a as string[];
  const right = q.choices.filter((c) => c.correct).map((c) => c.id);
  const hit = sel.filter((s) => right.includes(s)).length;
  const miss = sel.length - hit;
  if (hit === right.length && miss === 0) return 1;
  return q.partial ? Math.max(0, hit - miss) / right.length : 0;
}

export function grade(s: Session): ResultItem[] {
  return s.ids.map((id) => {
    const q = QUESTION_MAP[id];
    const a = s.answers[id];
    const sc = score(q, a);
    return { id, a, score: sc, st: !isAnswered(q, a) ? 'na' : sc === 1 ? 'ok' : 'ng' };
  });
}

export function wrongIds(st: AppState): string[] {
  return QUESTIONS.filter((q) => st.q[q.id]?.last === 0).map((q) => q.id);
}

function newSeed() { return Math.random().toString(36).slice(2, 10); }

export function buildPractice(st: AppState, opt: { title: string; pool: string[]; mode: OrderMode }): Session | null {
  const shuffle = st.settings.shuffle;
  const mix = (ids: string[]) => (shuffle || opt.mode === 'random' ? seeded(ids, newSeed()) : ids);
  const un = opt.pool.filter((id) => !st.q[id]);
  const ng = opt.pool.filter((id) => st.q[id]?.last === 0);
  const ok = opt.pool.filter((id) => st.q[id]?.last === 1);
  let ids: string[];
  if (opt.mode === 'unanswered') ids = mix(un);
  else if (opt.mode === 'wrong') ids = mix(ng);
  // 「問題をシャッフル」ON のランダムは未回答・間違いを優先する
  else ids = shuffle ? [...mix([...un, ...ng]), ...mix(ok)] : mix(opt.pool);
  ids = ids.slice(0, EXAM.practiceSize);
  if (!ids.length) return null;
  return { kind: 'practice', title: opt.title, ids, answers: {}, idx: 0, seed: shuffle ? newSeed() : 'fixed', startedAt: Date.now(), sec: 0 };
}

/** 公式の分野配分(中央値)に比例して出題し、ケーススタディを 1 件まとめて最後に置く */
export function buildMock(): Session {
  const seed = newSeed();
  const total = Math.min(EXAM.mock.questions, QUESTIONS.length);
  const caseIds = [...new Set(QUESTIONS.flatMap((q) => (q.caseId ? [q.caseId] : [])))];
  const pick = seeded(caseIds, seed)[0];
  const caseQs = QUESTIONS.filter((q) => pick && q.caseId === pick).slice(0, total);
  const rest = QUESTIONS.filter((q) => !q.caseId);
  const sum = EXAM.domains.reduce((n, d) => n + (d.weight[0] + d.weight[1]) / 2, 0);
  const chosen: Question[] = [];
  for (const d of EXAM.domains) {
    const skills = d.skills.map((s) => s.id);
    const want = Math.round((total * (d.weight[0] + d.weight[1])) / 2 / sum) - caseQs.filter((q) => skills.includes(q.category)).length;
    chosen.push(...seeded(rest.filter((q) => skills.includes(q.category)), seed + d.id).slice(0, Math.max(0, want)));
  }
  const need = total - caseQs.length;
  if (chosen.length < need) {
    const left = rest.filter((q) => !chosen.includes(q));
    chosen.push(...seeded(left, seed + 'fill').slice(0, need - chosen.length));
  }
  const ids = [...seeded(chosen, seed + 'mix').slice(0, need), ...caseQs].map((q) => q.id);
  const now = Date.now();
  return { kind: 'mock', title: '模擬試験', ids, answers: {}, idx: 0, seed, startedAt: now, endAt: now + EXAM.mock.minutes * 60000, sec: 0 };
}
