// 問題データの整合性を調べる: npm run validate
import { runnerImport } from 'vite';
const load = async (f) => (await runnerImport(f)).module;
const { ALL } = await load('./src/data/questions/index.ts');
const { CASES } = await load('./src/data/cases.ts');
const exam = await load('./src/data/exam.ts');
const skills = exam.SKILLS.map((s) => s.id);

const errors = [];
const err = (q, msg) => errors.push(`${q.id}: ${msg}`);
const dup = (list) => list.filter((v, i) => list.indexOf(v) !== i);

for (const id of dup(ALL.map((q) => q.id))) errors.push(`ID重複: ${id}`);
for (const t of dup(ALL.map((q) => q.question))) errors.push(`問題文重複: ${t}`);
let longest = 0, single = 0;
for (const q of ALL) {
  if (!skills.includes(q.category)) err(q, `分野が不正: ${q.category}`);
  if (!q.refs.length || q.refs.some((r) => !/^https:\/\/learn\.microsoft\.com\//.test(r.url) || !r.checked)) err(q, '参照が不正');
  if (!q.point || !q.products.length) err(q, 'ポイント/製品がない');
  if (q.caseId && !CASES.some((c) => c.id === q.caseId)) err(q, 'ケースがない');
  if (q.type === 'drag-and-drop') {
    const { items, targets, correctMatches } = q;
    if (items.length < 3 || dup(items.map((i) => i.label)).length || dup(targets.map((i) => i.label)).length) err(q, 'カードが不正');
    if (items.some((i) => !i.why || !targets.some((t) => t.id === correctMatches[i.id]))) err(q, '対応が不正');
    continue;
  }
  const ok = q.choices.filter((c) => c.correct);
  if (q.choices.length < 4 || !ok.length || ok.length === q.choices.length) err(q, '選択肢数が不正');
  if (dup(q.choices.map((c) => c.label)).length) err(q, '選択肢重複');
  if (q.choices.some((c) => !c.why)) err(q, '解説がない');
  const stated = q.question.match(/([2-9])つ選択/)?.[1];
  if (q.type === 'multiple' ? Number(stated) !== ok.length : stated) err(q, '「nつ選択」と正解数が不一致');
  if (q.type === 'single') { single++; if (ok[0].label.length > Math.max(...q.choices.filter((c) => !c.correct).map((c) => c.label.length))) longest++; }
}
for (const c of CASES) if (!ALL.some((q) => q.caseId === c.id)) errors.push(`設問のないケース: ${c.id}`);
const count = (f) => ALL.reduce((o, q) => ({ ...o, [f(q)]: (o[f(q)] ?? 0) + 1 }), {});
console.log('合計', ALL.length, count((q) => q.type), count((q) => q.category), '難易度', count((q) => q.difficulty));
console.log(`正解だけが最長の単一選択: ${longest}/${single}`);
console.log(errors.length ? errors.join('\n') : 'エラーなし');
if (process.argv.includes('--urls')) console.log([...new Set(ALL.flatMap((q) => q.refs.map((r) => r.url)))].join('\n'));
process.exit(errors.length ? 1 : 0);
