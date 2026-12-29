export type QuestionType = 'single' | 'multiple' | 'drag-and-drop';
export type Difficulty = 1 | 2 | 3;

export interface Choice {
  id: string;
  label: string;
  correct: boolean;
  /** 正解の理由 / 間違いの理由 */
  why: string;
}
export interface MatchItem { id: string; label: string; why: string }
export interface MatchTarget { id: string; label: string }

/** Microsoft Learn の参照先。checked は内容を確認した日 */
export interface Reference { title: string; url: string; checked: string }

interface Base {
  id: string;
  /** exam.ts の Skill.id */
  category: string;
  difficulty: Difficulty;
  question: string;
  products: string[];
  point: string;
  refs: Reference[];
  /** true のとき部分点を付ける */
  partial?: boolean;
  /** ケーススタディの ID(cases.ts) */
  caseId?: string;
}
export interface ChoiceQuestion extends Base { type: 'single' | 'multiple'; choices: Choice[] }
export interface MatchQuestion extends Base {
  type: 'drag-and-drop';
  items: MatchItem[];
  targets: MatchTarget[];
  correctMatches: Record<string, string>;
}
export type Question = ChoiceQuestion | MatchQuestion;

export interface CaseStudy { id: string; title: string; sections: { heading: string; body: string }[] }

/** 選択式は選択肢 ID の配列、ドラッグ&ドロップは カードID → 説明ID */
export type Answer = string[] | Record<string, string>;
