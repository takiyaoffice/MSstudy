import type { IconName } from '../../components/Icon';
import type { Reference } from '../types';

/** 文中の記法: [[用語ID]] / [[用語ID|表示名]] = 用語リンク、**強調**、行頭「・」= 箇条書き */
export type Rich = string;

export type Figure =
  /** 上から下へ進む流れ。who は誰が(何が)行うか */
  | { kind: 'flow'; title: string; steps: { who?: string; label: string; note?: string }[] }
  /** 中心の考え方と周辺の機能の関係 */
  | { kind: 'hub'; title: string; center: string; nodes: { label: string; note: string }[] }
  /** 条件による分かれ道 */
  | { kind: 'branch'; title: string; ask: string; arms: { when: string; then: string; note?: string }[] }
  /** 役割ごとの担当。登場人物を横に並べて見せる */
  | { kind: 'roles'; title: string; roles: { who: string; does: string[] }[] }
  /** 下から積み上がる段階 */
  | { kind: 'stack'; title: string; layers: { label: string; note: string }[] };

/** 絵で見る比較。その機能がない場合と、ある場合 */
export interface PicNode { icon: IconName; label: string }
export interface Picture { title: string; before: { nodes: PicNode[]; result: string }; after: { nodes: PicNode[]; result: string } }

/** 簡易シミュレーション。選択肢を変えると run の結果が図に反映される */
export type Tone = 'ok' | 'warn' | 'ng' | 'info';
export interface LabOut {
  tone: Tone; title: string; why: string;
  /** 到達した(または止まった)場所。nodes の添え字 */
  at: number; stop?: boolean;
  rows?: { label: string; value: string; tone: Tone }[];
  /** 年表。max 年までの棒で期間を表す */
  bars?: { max: number; items: { label: string; to: number; text: string; tone: Tone }[] };
}
export type LabState = Record<string, number>;
export interface Lab {
  title: string; intro: string; goal: string;
  controls: { id: string; label: string; options: string[] }[];
  /** 文字を入力して試す場合の初期値 */
  text?: { label: string; value: string };
  nodes: PicNode[];
  run: (v: LabState, text: string) => LabOut;
  done: (v: LabState, out: LabOut, text: string) => boolean;
}

export type SectionId = 'concept' | 'how' | 'example' | 'setup' | 'exam';
export type CheckKind = '用語' | '目的' | '仕組み' | '利用場面' | '違い';
export interface CheckChoice { label: string; why: string; correct: boolean }
export interface CheckQuestion { kind: CheckKind; question: string; section: SectionId; choices: CheckChoice[] }

export interface Lesson {
  id: string;
  /** 'overview' または exam.ts の Skill.id */
  field: string;
  title: string;
  lead: string;
  /** 3 = 最重要、2 = 重要、1 = 基本 */
  importance: 1 | 2 | 3;
  goals: string[];
  relation: Rich;
  /** 何か / なぜ必要か / 何を解決するか などを順に説明する */
  concept: { h: string; body: Rich }[];
  how: Rich;
  figures: Figure[];
  example: { title: string; body: Rich; result: Rich };
  setup: { aim: Rich; where: string[]; items: { name: string; mean: Rich }[]; after: Rich };
  exam: { terms: string[]; confuse: Rich[]; judge: Rich[]; spec: Rich[] };
  /** 公式説明との対比。quote は公式ページの短い原文 */
  official?: { plain: string; quote: string; ref: Reference; note: string };
  /** 関連する比較表の ID */
  compare: string[];
  refs: Reference[];
  check: CheckQuestion[];
}

/** 用語の掘り下げ解説 */
export interface TermMore {
  /** 身近なたとえ */
  image: string;
  why: Rich; how: Rich[]; note: Rich[];
  /** [よくある誤解, 正しい理解] */
  miss: [string, string];
}
export interface Term {
  id: string; name: string; yomi: string; en: string; fields: string[];
  def: string; detail: Rich; example: Rich;
  products: string[]; confuse: string[]; related: string[]; point: Rich; refs: Reference[];
  more: TermMore;
}
export interface Comparison {
  id: string; title: string; terms: string[]; cols: string[];
  rows: { label: string; cells: string[] }[];
  /** どの場面でどちらを選ぶか */
  when: { scene: string; pick: string; why: string }[];
  note: Rich; refs: Reference[];
}
