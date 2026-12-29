import { CASES } from '../data/cases';
import type { Answer, Question } from '../data/types';
import { seeded } from '../lib/engine';
import { Icon } from './Icon';

const TYPE = { single: '選択式(単一選択)', multiple: '選択式(複数選択)', 'drag-and-drop': 'ドラッグ&ドロップ' };
export function TypeChip({ q }: { q: Question }) {
  const n = q.type === 'multiple' ? `・${q.choices.filter((c) => c.correct).length}つ選択` : '';
  return <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-bold ${q.type === 'drag-and-drop' ? 'bg-violetsoft text-violet' : 'bg-soft text-brandink'}`}>{TYPE[q.type]}{n}</span>;
}
export function CaseBox({ id }: { id: string }) {
  const c = CASES.find((x) => x.id === id);
  if (!c) return null;
  return <details className="card mt-3 px-3 py-2 text-sm" open><summary className="min-h-8 cursor-pointer py-1 font-bold text-brandink">ケーススタディ:{c.title}</summary>{c.sections.map((s) => <div key={s.heading} className="py-1.5"><h3 className="font-bold">{s.heading}</h3><p className="whitespace-pre-line leading-relaxed text-sub">{s.body}</p></div>)}</details>;
}

const H = ({ children }: { children: string }) => <h3 className="mb-2 mt-6 text-[15px] font-bold">{children}</h3>;
const box = { ok: 'border-ok/50 bg-oksoft', ng: 'border-ng/50 bg-ngsoft', none: 'border-line bg-card' };

/** 解説の本体。a が未定義なら未回答として表示する */
export function Explanation({ q, a, seed }: { q: Question; a?: Answer; seed: string }) {
  let body;
  if (q.type === 'drag-and-drop') {
    const m = (a ?? {}) as Record<string, string>;
    const t = (id?: string) => q.targets.find((x) => x.id === id)?.label;
    const bad = q.items.filter((i) => m[i.id] !== q.correctMatches[i.id]);
    body = <>
      <H>正しい組み合わせ</H>
      <div className="grid gap-2">{q.items.map((i) => <div key={i.id} className={`rounded-lg border p-3 text-sm leading-relaxed ${box.ok}`}><p className="font-bold">{i.label}</p><p>→ {t(q.correctMatches[i.id])}</p></div>)}</div>
      <H>あなたが配置した組み合わせ</H>
      <div className="grid gap-2">{q.items.map((i) => { const ok = m[i.id] === q.correctMatches[i.id]; return <div key={i.id} className={`flex gap-2 rounded-lg border p-3 text-sm leading-relaxed ${ok ? box.ok : box.ng}`}><Icon name={ok ? 'tick' : 'x'} size={18} className={ok ? 'text-ok' : 'text-ng'} /><div><p className="font-bold">{i.label}</p><p>→ {t(m[i.id]) ?? '未配置'}</p></div></div>; })}</div>
      {bad.length > 0 && <p className="mt-3 text-sm text-ng">間違えた組み合わせ:{bad.map((i) => i.label).join('、')}</p>}
      <H>各機能の説明</H>
      <dl className="grid gap-3 text-sm leading-relaxed">{q.items.map((i) => <div key={i.id}><dt className="font-bold">{i.label}</dt><dd className="text-sub">{i.why}</dd></div>)}</dl>
    </>;
  } else {
    const list = seeded(q.choices, seed + q.id).map((c, i) => ({ ...c, l: 'ABCDEFG'[i] }));
    const sel = (a as string[] | undefined) ?? [];
    const line = (c: (typeof list)[number], tone: string) => <div key={c.id} className={`rounded-lg border px-3 py-2.5 text-sm leading-relaxed ${tone}`}><span className="mr-2 font-bold">{c.l}</span>{c.label}</div>;
    body = <>
      <H>あなたの回答</H>
      <div className="grid gap-2">{sel.length ? list.filter((c) => sel.includes(c.id)).map((c) => line(c, c.correct ? box.ok : box.ng)) : <p className="text-sm text-sub">未回答</p>}</div>
      <H>正解</H>
      <div className="grid gap-2">{list.filter((c) => c.correct).map((c) => line(c, box.ok))}</div>
      <H>解説</H>
      <div className="grid gap-4">{list.map((c) => <div key={c.id} className="flex gap-2 text-sm leading-relaxed"><Icon name={c.correct ? 'tick' : 'x'} size={18} className={`mt-0.5 ${c.correct ? 'text-ok' : 'text-ng'}`} /><div><p className="font-bold">{c.l}. {c.label}<span className={`ml-2 text-xs ${c.correct ? 'text-ok' : 'text-ng'}`}>{c.correct ? '正しい' : '誤り'}</span></p><p className="mt-0.5 text-sub">{c.why}</p></div></div>)}</div>
    </>;
  }
  return <>
    {body}
    <H>試験で押さえるポイント</H><p className="rounded-lg bg-soft p-3 text-sm leading-relaxed">{q.point}</p>
    <H>関連する製品・機能</H><div className="flex flex-wrap gap-2">{q.products.map((p) => <span key={p} className="rounded-full border border-line bg-card px-3 py-1 text-xs">{p}</span>)}</div>
    <H>関連知識</H>
    <div className="grid gap-2">{q.refs.map((r) => <a key={r.url} href={r.url} target="_blank" rel="noreferrer" className="flex min-h-12 items-center justify-between gap-2 rounded-lg border border-softline bg-card px-3 py-2 text-sm font-bold text-brandink"><span>{r.title}<span className="block text-[11px] font-normal text-sub">Microsoft Learn(要ネット接続)・確認日 {r.checked}</span></span><Icon name="link" size={18} /></a>)}</div>
  </>;
}
