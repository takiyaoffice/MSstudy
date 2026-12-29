import type { ChoiceQuestion, Difficulty, MatchQuestion, Question } from './types';
import { REFS, type RefKey } from './refs';

/** 作問ヘルパー。c() が正解、x() が不正解の選択肢。第2引数がその選択肢の解説 */
type Opt = [label: string, why: string, correct: boolean];
export const c = (label: string, why: string): Opt => [label, why, true];
export const x = (label: string, why: string): Opt => [label, why, false];
type Pair = [item: string, target: string, why: string];
interface Extra { partial?: boolean; caseId?: string }

/**
 * 分野ごとに q(選択式)と m(ドラッグ&ドロップ)を作る。
 * 番号は学習履歴のキーになるため、公開後は変更・再利用しない。
 */
export function author(category: string, prefix: string) {
  const list: Question[] = [];
  const base = (no: number, difficulty: Difficulty, question: string, products: string, refs: string, point: string, extra?: Extra) => ({
    id: `SC401-${prefix}-${String(no).padStart(3, '0')}`, category, difficulty, question, point,
    products: products.split(','),
    refs: refs.split(' ').map((k) => {
      const r = REFS[k as RefKey];
      if (!r) throw new Error(`未定義の参照: ${k}`);
      return r;
    }),
    ...extra,
  });
  const q = (no: number, lv: Difficulty, question: string, products: string, refs: string, point: string, opts: Opt[], extra?: Extra) => {
    const type: ChoiceQuestion['type'] = opts.filter((o) => o[2]).length > 1 ? 'multiple' : 'single';
    list.push({ ...base(no, lv, question, products, refs, point, extra), type, choices: opts.map(([label, why, correct], i) => ({ id: 'abcdefg'[i], label, why, correct })) });
  };
  /** 同じ行の [機能, 説明] が正しい組み合わせになる。既定で部分点あり */
  const m = (no: number, lv: Difficulty, question: string, products: string, refs: string, point: string, pairs: Pair[], extra?: Extra) => {
    const item: MatchQuestion = {
      ...base(no, lv, question, products, refs, point, { partial: true, ...extra }), type: 'drag-and-drop',
      items: pairs.map(([label, , why], i) => ({ id: 'abcdefg'[i], label, why })),
      targets: pairs.map(([, label], i) => ({ id: String(i + 1), label })),
      correctMatches: Object.fromEntries(pairs.map((_, i) => ['abcdefg'[i], String(i + 1)])),
    };
    list.push(item);
  };
  return { list, q, m };
}
