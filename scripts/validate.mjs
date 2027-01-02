// 問題データの整合性を調べる: npm run validate
import { runnerImport } from 'vite';
const load = async (f) => (await runnerImport(f)).module;
const { ALL } = await load('./src/data/questions/index.ts');
const { CASES } = await load('./src/data/cases.ts');
const exam = await load('./src/data/exam.ts');
const skills = exam.SKILLS.map((s) => s.id);

const learn = await load('./src/data/learn/index.ts');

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

// ---- 基礎学習・用語・比較表 ----
const { LESSONS, TERMS, COMPARISONS, FIELDS, TERM_MAP, COMPARISON_MAP, minutesOf } = learn;
const LEARN_REFS = [...LESSONS, ...TERMS, ...COMPARISONS].flatMap((x) => x.refs);
for (const id of [...dup(LESSONS.map((l) => l.id)), ...dup(TERMS.map((t) => t.id)), ...dup(TERMS.map((t) => t.name)), ...dup(COMPARISONS.map((c) => c.id))]) errors.push(`教材のID・名称の重複: ${id}`);
const links = (o) => [...JSON.stringify(o).matchAll(/\[\[([^\]|]+)/g)].map((m) => m[1]);
const known = (x, ids) => { for (const i of ids) if (!TERM_MAP[i]) err(x, `未定義の用語: ${i}`); };
const used = new Set();
let ckLong = 0, ckAll = 0;
for (const l of LESSONS) {
  if (!FIELDS.some((f) => f.id === l.field)) err(l, '分野が不正');
  if (!l.refs.length || !l.goals.length || l.concept.length < 3 || !l.figures.length || l.setup.items.length < 3 || !l.exam.confuse.length || !l.exam.judge.length || !l.exam.spec.length) err(l, '構成が不足');
  if (l.check.length < 3 || l.check.length > 5) err(l, '理解度チェックは3〜5問');
  known(l, [...links(l), ...l.exam.terms]);
  [...links(l), ...l.exam.terms].forEach((i) => used.add(i));
  for (const c of l.compare) if (!COMPARISON_MAP[c]) err(l, `未定義の比較表: ${c}`);
  if (minutesOf(l) < 5 || minutesOf(l) > 10) err(l, `目安が${minutesOf(l)}分`);
  for (const q of l.check) {
    const ok = q.choices.filter((c) => c.correct);
    if (q.choices.length !== 4 || ok.length !== 1 || dup(q.choices.map((c) => c.label)).length || q.choices.some((c) => !c.why)) err(l, `チェック問題が不正: ${q.question}`);
    ckAll++; if (ok[0].label.length > Math.max(...q.choices.filter((c) => !c.correct).map((c) => c.label.length))) ckLong++;
  }
}
for (const f of FIELDS) if (!LESSONS.some((l) => l.field === f.id)) errors.push(`教材のない分野: ${f.id}`);
for (const t of TERMS) {
  if (!t.def || !t.detail || !t.example || !t.point || !t.refs.length || !/^[ぁ-んー]+( [ぁ-んー]+)*$/.test(t.yomi)) err(t, '用語の項目が不足、または読みが不正');
  const m = t.more;
  if (!m || !m.image || !m.why || m.how.length < 3 || m.note.length < 2 || m.miss.some((v) => !v) || [m.why, ...m.how, ...m.note, ...m.miss].some((v) => (v.split('**').length + v.split('`').length) % 2)) err(t, '用語の掘り下げ解説が不足、または記法が不正');
  if (!t.fields.length || t.fields.some((f) => !FIELDS.some((x) => x.id === f))) err(t, '用語の分野が不正');
  known(t, [...links(t), ...t.confuse, ...t.related]);
  if (t.confuse.includes(t.id) || t.related.includes(t.id)) err(t, '自分自身への関連');
  if (!used.has(t.id)) err(t, 'どの教材からも参照されていない');
}
// 図とシミュレーション: 全テーマにあり、全組み合わせで正しく動き、初期状態では未達成、かつ達成できること
const { PICTURES, LABS } = (await runnerImport('./src/data/learn/visuals.ts')).module;
let combos = 0;
for (const l of LESSONS) {
  const lab = LABS[l.id];
  if (!PICTURES[l.id] || !lab) { err(l, '図またはシミュレーションがない'); continue; }
  let sets = [{}];
  for (const c of lab.controls) sets = sets.flatMap((s) => c.options.map((_, i) => ({ ...s, [c.id]: i })));
  const texts = lab.text ? [lab.text.value, '', '社員番号 AB123456'] : [''];
  let reached = 0;
  for (const s of sets) for (const t of texts) {
    combos++;
    const o = lab.run(s, t);
    if (!o?.title || !o.why || !(o.at >= 0 && o.at < lab.nodes.length)) err(l, `シミュレーションの結果が不正 ${JSON.stringify(s)}`);
    else if (lab.done(s, o, t)) reached++;
  }
  const s0 = sets[0], t0 = texts[0];
  if (!reached) err(l, 'シミュレーションの課題を達成できない');
  if (lab.done(s0, lab.run(s0, t0), t0)) err(l, 'シミュレーションの課題が最初から達成済み');
}
console.log(`シミュレーション ${Object.keys(LABS).length} / 全組み合わせ ${combos}`);
for (const c of COMPARISONS) { known(c, c.terms); if (c.rows.some((r) => r.cells.length !== c.cols.length) || !c.when.length) err(c, '比較表が不正'); }
console.log(`教材 ${LESSONS.length}テーマ / チェック ${ckAll}問(正解だけが最長 ${ckLong}) / 用語 ${TERMS.length} / 比較表 ${COMPARISONS.length} / 目安 ${LESSONS.map(minutesOf).join(',')}分`);
if (process.argv.includes('--quotes')) console.log(JSON.stringify(LESSONS.filter((l) => l.official).map((l) => ({ id: l.id, quote: l.official.quote, url: l.official.ref.url }))));
console.log(errors.length ? errors.join('\n') : 'エラーなし');
if (process.argv.includes('--urls')) console.log([...new Set([...ALL.flatMap((q) => q.refs), ...LEARN_REFS].map((r) => r.url))].join('\n'));
process.exit(errors.length ? 1 : 0);
