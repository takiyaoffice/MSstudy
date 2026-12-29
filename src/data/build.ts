import type { ChoiceQuestion, Difficulty, MatchQuestion, Question } from './types';
import { REFS, type RefKey } from './refs';

/** 記述量を抑えるための作問ヘルパー。c() が正解、x() が不正解の選択肢 */
interface Meta { id: string; cat: string; lv?: Difficulty; q: string; prod: string[]; point: string; ref: RefKey[]; caseId?: string; partial?: boolean }
type Opt = [label: string, why: string, correct: boolean];
export const c = (label: string, why: string): Opt => [label, why, true];
export const x = (label: string, why: string): Opt => [label, why, false];

const base = (m: Meta) => ({ id: m.id, category: m.cat, difficulty: m.lv ?? 2, question: m.q, products: m.prod, point: m.point, refs: m.ref.map((r) => REFS[r]), caseId: m.caseId, partial: m.partial });

export function choice(m: Meta, ...opts: Opt[]): ChoiceQuestion {
  const type = opts.filter((o) => o[2]).length > 1 ? 'multiple' : 'single';
  return { ...base(m), type, choices: opts.map(([label, why, correct], i) => ({ id: 'abcdefg'[i], label, why, correct })) };
}
/** pairs: [機能, 説明, 解説]。同じ行の機能と説明が正しい組み合わせになる */
export function match(m: Meta, ...pairs: [item: string, target: string, why: string][]): MatchQuestion {
  return {
    ...base(m), partial: m.partial ?? true, type: 'drag-and-drop',
    items: pairs.map(([label, , why], i) => ({ id: 'abcdefg'[i], label, why })),
    targets: pairs.map(([, label], i) => ({ id: String(i + 1), label })),
    correctMatches: Object.fromEntries(pairs.map((_, i) => ['abcdefg'[i], String(i + 1)])),
  };
}
export type { Question };
