import { REFS, type RefKey } from '../refs';
import { TERM_MORE } from './termMore';
import type { CheckChoice, CheckKind, CheckQuestion, Comparison, Lesson, SectionId, Term } from './types';

/** 教材の作成ヘルパー。refs は refs.ts のキーを空白区切りで書く */
export const refs = (keys: string) => keys.split(' ').map((k) => {
  const r = REFS[k as RefKey];
  if (!r) throw new Error(`未定義の参照: ${k}`);
  return r;
});
type Opt = CheckChoice;
export const c = (label: string, why: string): Opt => ({ label, why, correct: true });
export const x = (label: string, why: string): Opt => ({ label, why, correct: false });
/** 理解度チェックの1問。section は「関連する学習内容」の戻り先 */
export const ck = (kind: CheckKind, section: SectionId, question: string, ...choices: Opt[]): CheckQuestion => ({ kind, section, question, choices });

type Src = Omit<Lesson, 'id' | 'refs' | 'official' | 'compare'> & {
  refs: string; compare?: string;
  official?: { plain: string; quote: string; ref: RefKey; note: string };
};
export const lesson = (id: string, s: Src): Lesson => ({
  ...s, id, refs: refs(s.refs), compare: s.compare?.split(' ') ?? [],
  official: s.official && { ...s.official, ref: REFS[s.official.ref] },
});

type TermSrc = [id: string, name: string, yomi: string, en: string, fields: string, def: string, detail: string, example: string, products: string, confuse: string, related: string, point: string, refs: string];
const ids = (s: string) => (s ? s.split(' ') : []);
export const term = (...[id, name, yomi, en, fields, def, detail, example, products, confuse, related, point, ref]: TermSrc): Term => ({
  id, name, yomi, en, fields: ids(fields), def, detail, example, products: products.split(','), confuse: ids(confuse), related: ids(related), point, refs: refs(ref), more: TERM_MORE[id],
});
export const comparison = (s: Omit<Comparison, 'terms' | 'refs'> & { terms: string; refs: string }): Comparison => ({ ...s, terms: ids(s.terms), refs: refs(s.refs) });
