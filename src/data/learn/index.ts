import type { IconName } from '../../components/Icon';
import { EXAM } from '../exam';
import type { Comparison, Figure, Lesson, Term } from './types';
import overview from './overview';
import protect from './protect';
import loss from './loss';
import risk from './risk';
import { COMPARISONS } from './compare';
import { TERMS } from './terms';
export { COMPARISONS, TERMS };

/** 並び順がそのまま「次のテーマ」の順になる。分野名と比率は exam.ts から取得する */
export const LESSONS: Lesson[] = [...overview, ...protect, ...loss, ...risk];
export const LESSON_MAP: Record<string, Lesson> = Object.fromEntries(LESSONS.map((l) => [l.id, l]));

export interface FieldInfo { id: string; name: string; about: string; icon: IconName; weight?: [number, number]; domain?: string }
const ABOUT: Record<string, string> = {
  classification: '守るべき情報を「見つける」ための土台',
  labels: '情報に「印」を付け、暗号化などの保護を適用する',
  platform: '社内サーバーの文書とメールを守る',
  dlp: '機密情報の不適切な共有を検出し、止める',
  endpoint: 'PC上のコピー・印刷・アップロードを制御する',
  retention: '必要な期間だけ残し、不要なデータを消す',
  irm: '人の行動から、内部のリスクを見つける',
  alerts: '記録・通知・調査で、起きたことを確かめる',
  ai: 'Copilotなどの生成AIを安全に使う',
};
export const FIELDS: FieldInfo[] = [
  { id: 'overview' as string, name: 'SC-401の全体像', about: '試験の目的と、各分野のつながりを知る', icon: 'map' },
  ...EXAM.domains.flatMap((d) => d.skills.map((s) => ({ id: s.id, name: s.name, about: ABOUT[s.id] ?? '', icon: s.icon, weight: d.weight, domain: d.name }))),
];
export const FIELD_MAP = Object.fromEntries(FIELDS.map((f) => [f.id, f]));
export const lessonsOf = (field: string) => LESSONS.filter((l) => l.field === field);

const figureText = (f: Figure) => JSON.stringify(f).match(/[^"{}[\]:,]*[ぁ-んァ-ヶ一-龠][^"]*/g) ?? [];
const plain = (l: Lesson) => [
  l.lead, ...l.goals, l.relation, ...l.concept.flatMap((s) => [s.h, s.body]), l.how, l.example.body, l.example.result,
  l.setup.aim, ...l.setup.items.flatMap((i) => [i.name, i.mean]), l.setup.after, ...l.exam.confuse, ...l.exam.judge, ...l.exam.spec, ...l.figures.flatMap(figureText),
].join('').replace(/\[\[[^|\]]*\|?|\]\]|\*\*/g, '').length;
/** 読む速さを毎分500字、シミュレーションを1分、理解度チェックを1問30秒として見積もる */
export const minutesOf = (l: Lesson) => Math.max(5, Math.round(plain(l) / 500 + 1 + l.check.length * 0.5));
export const TERM_MAP: Record<string, Term> = Object.fromEntries(TERMS.map((t) => [t.id, t]));
export const COMPARISON_MAP: Record<string, Comparison> = Object.fromEntries(COMPARISONS.map((c) => [c.id, c]));
