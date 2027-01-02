import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Rich, TermProvider } from '../components/Rich';
import { Empty, Header, Screen, Segment } from '../components/ui';
import { COMPARISONS, COMPARISON_MAP, FIELDS, FIELD_MAP, LESSONS, TERMS, TERM_MAP } from '../data/learn';
import { back, go } from '../lib/router';
import { RefList } from './Lesson';

const hira = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/\s/g, '');
const ROWS = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'やゆよ', 'らりるれろ', 'わをん'];
/** 濁点・半濁点を外して五十音の行を求める */
const rowOf = (yomi: string) => { const h = yomi.normalize('NFD')[0]; return ROWS.find((r) => r.includes(h))?.[0] ?? 'その他'; };
const SORTED = [...TERMS].sort((a, b) => a.yomi.localeCompare(b.yomi, 'ja'));
const INDEX = new Map(TERMS.map((t) => [t.id, hira(`${t.name} ${t.yomi} ${t.en} ${t.def}`)]));

/** 詳細から戻ったときに同じ条件で表示するため、アプリを開いている間は残す */
const keep = { q: '', field: '', tab: 'terms' as 'terms' | 'compare' };
export function TermList() {
  const [s, setS] = useState(keep);
  const set = (p: Partial<typeof keep>) => setS(Object.assign(keep, p) && { ...keep });
  const words = s.q.trim().split(/\s+/).map(hira).filter(Boolean);
  const list = SORTED.filter((t) => (!s.field || t.fields.includes(s.field)) && words.every((w) => INDEX.get(t.id)!.includes(w)));
  const groups = ROWS.map((r) => ({ r: r[0], items: list.filter((t) => rowOf(t.yomi) === r[0]) })).filter((g) => g.items.length);
  return (
    <Screen tab="home">
      <Header title="用語辞典" onBack={() => back('learn')} />
      <div className="px-4 pb-6">
        <Segment items={[{ id: 'terms', label: `用語(${TERMS.length})` }, { id: 'compare', label: `似た機能の比較(${COMPARISONS.length})` }]} value={s.tab} onChange={(tab) => set({ tab })} />
        {s.tab === 'compare' ? <><p className="my-3 text-sm leading-relaxed">混同しやすい機能を、目的と使う場面で整理しています。</p><div className="card divide-y divide-line px-4">{COMPARISONS.map((c) => <button key={c.id} type="button" onClick={() => go(`compare/${c.id}`)} className="flex min-h-14 w-full items-center gap-3 py-2 text-left text-[15px] font-bold leading-snug"><span className="flex-1">{c.title}</span><Icon name="next" size={18} className="text-sub" /></button>)}</div></> : <>
          <label className="mt-3 flex h-12 items-center gap-2 rounded-lg border border-line bg-card px-3 focus-within:border-brand"><Icon name="search" size={19} className="text-sub" /><input type="search" aria-label="用語を検索" placeholder="用語・読み・英語で検索" value={s.q} onChange={(e) => set({ q: e.target.value })} className="h-full min-w-0 flex-1 bg-transparent text-base outline-none" /></label>
          <label className="mt-2 flex items-center gap-3 text-sm"><span className="shrink-0">分野</span><select value={s.field} onChange={(e) => set({ field: e.target.value })} className="h-12 min-w-0 flex-1 rounded-lg border border-line bg-card px-2 text-base"><option value="">すべての分野</option>{FIELDS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
          <p role="status" className="mb-1 mt-3 text-[13px] text-sub">{list.length}語(五十音順)</p>
          {groups.map((g) => <section key={g.r}><h2 className="mb-1.5 mt-4 text-[13px] font-bold text-brandink">{g.r}行</h2><div className="card divide-y divide-line px-4">{g.items.map((t) => <button key={t.id} type="button" onClick={() => go(`term/${t.id}`)} className="flex min-h-14 w-full items-center gap-3 py-2.5 text-left"><span className="min-w-0 flex-1"><span className="block text-[15px] font-bold leading-snug">{t.name}</span><span className="mt-0.5 block text-[13px] leading-snug text-sub">{t.def}</span></span><Icon name="next" size={18} className="text-sub" /></button>)}</div></section>)}
          {!list.length && <div className="mt-3"><Empty>一致する用語がありません。<br />言葉を短くするか、分野を「すべて」にしてください。</Empty></div>}
        </>}
      </div>
    </Screen>
  );
}

const H = ({ children }: { children: string }) => <h2 className="mb-1.5 mt-6 text-[15px] font-bold text-brandink">{children}</h2>;
const Chips = ({ ids }: { ids: string[] }) => <div className="flex flex-wrap gap-2">{ids.map((i) => <button key={i} type="button" onClick={() => go(`term/${i}`)} className="min-h-11 rounded-lg border border-softline bg-soft px-3 text-sm font-bold text-brandink">{TERM_MAP[i].name}</button>)}</div>;
const Row = ({ label, onClick }: { label: string; onClick: () => void }) => <button type="button" onClick={onClick} className="flex min-h-12 w-full items-center gap-2 py-2 text-left text-sm font-bold"><span className="flex-1">{label}</span><Icon name="next" size={16} className="text-sub" /></button>;

const bullets = (a: string[]) => a.map((x) => `・${x}`).join('\n');

export function TermDetail({ id }: { id: string }) {
  const t = TERM_MAP[id];
  if (!t) return <TermList />;
  const cmp = COMPARISONS.filter((c) => c.terms.includes(id));
  const lessons = LESSONS.filter((l) => l.exam.terms.includes(id));
  return (
    <Screen tab="home">
      <Header title="用語の詳細" onBack={() => back('terms')} />
      <article className="px-4 pb-8">
        <h1 className="mt-2 text-[22px] font-bold leading-snug">{t.name}</h1>
        <p className="mt-1 text-[13px] leading-relaxed text-sub">{t.yomi}<br />{t.en}</p>
        <p className="mt-4 rounded-xl bg-soft p-4 text-[15px] font-bold leading-relaxed">{t.def}</p>
        <H>たとえると</H><Rich>{t.more.image}</Rich>
        <H>詳しい説明</H><Rich>{t.detail}</Rich>
        <H>なぜ必要か</H><Rich>{t.more.why}</Rich>
        <H>仕組みと使い方</H><Rich>{bullets(t.more.how)}</Rich>
        <H>具体的な利用例</H><Rich>{t.example}</Rich>
        <H>注意点</H><Rich>{bullets(t.more.note)}</Rich>
        <H>よくある誤解</H>
        <dl className="card grid gap-3 p-4 text-[15px] leading-[1.8]"><div><dt className="text-[13px] font-bold text-sub">誤解</dt><dd><Rich>{t.more.miss[0]}</Rich></dd></div><div className="border-t border-line pt-3"><dt className="text-[13px] font-bold text-brandink">正しくは</dt><dd><Rich>{t.more.miss[1]}</Rich></dd></div></dl>
        <H>SC-401での重要ポイント</H><Rich>{t.point}</Rich>
        <H>関連するMicrosoft製品・機能</H><p className="text-sm leading-relaxed">{t.products.join('、')}</p>
        {t.confuse.length > 0 && <><H>混同しやすい用語</H><Chips ids={t.confuse} /></>}
        {cmp.length > 0 && <><H>比較表</H><div className="card divide-y divide-line px-4">{cmp.map((c) => <Row key={c.id} label={c.title} onClick={() => go(`compare/${c.id}`)} />)}</div></>}
        {t.related.length > 0 && <><H>関連する用語</H><Chips ids={t.related} /></>}
        {lessons.length > 0 && <><H>この用語を学ぶテーマ</H><div className="card divide-y divide-line px-4">{lessons.map((l) => <Row key={l.id} label={l.title} onClick={() => go(`lesson/${l.id}`)} />)}</div></>}
        <H>Microsoft Learn</H><RefList refs={t.refs} />
        <p className="mt-3 text-xs leading-relaxed text-sub">分野:{t.fields.map((f) => FIELD_MAP[f].name).join('、')}<br />説明は、Microsoft Learnをもとに本アプリが独自にまとめたものです。</p>
      </article>
    </Screen>
  );
}

export function CompareDetail({ id }: { id: string }) {
  const c = COMPARISON_MAP[id];
  if (!c) return <TermList />;
  const two = c.cols.length === 2;
  return (
    <TermProvider><Screen tab="home">
      <Header title="似た機能の比較" onBack={() => back('terms')} />
      <article className="px-4 pb-8">
        <h1 className="mt-2 text-xl font-bold leading-snug">{c.title}</h1>
        <p className="mt-3 rounded-xl bg-soft p-4 text-[15px] leading-relaxed">{c.note}</p>
        <H>違いの一覧</H>
        {two ? <table className="w-full table-fixed border-collapse overflow-hidden rounded-lg text-left text-sm"><thead><tr>{c.cols.map((x) => <th key={x} scope="col" className="border border-line bg-soft p-2.5 leading-snug text-brandink [overflow-wrap:anywhere]">{x}</th>)}</tr></thead>
          {c.rows.map((r) => <tbody key={r.label}><tr><th colSpan={2} scope="rowgroup" className="border border-line px-2.5 pb-1 pt-2.5 text-xs text-sub">{r.label}</th></tr><tr>{r.cells.map((x, i) => <td key={i} className="border border-line p-2.5 align-top leading-relaxed">{x}</td>)}</tr></tbody>)}</table>
          : <div className="grid gap-3">{c.rows.map((r) => <section key={r.label} className="card p-3"><h3 className="text-[13px] font-bold text-sub">{r.label}</h3><dl className="mt-1 divide-y divide-line text-sm leading-relaxed">{r.cells.map((x, i) => <div key={i} className="grid grid-cols-[112px_1fr] gap-3 py-2"><dt className="font-bold text-brandink">{c.cols[i]}</dt><dd>{x}</dd></div>)}</dl></section>)}</div>}
        <H>場面ごとの使い分け</H>
        <ul className="grid gap-2.5">{c.when.map((w) => <li key={w.scene} className="card p-3 text-sm leading-relaxed"><p>{w.scene}</p><p className="mt-1 font-bold text-brandink">→ {w.pick}</p><p className="mt-0.5 text-[13px] text-sub">{w.why}</p></li>)}</ul>
        <H>用語を詳しく見る</H><Chips ids={c.terms} />
        <H>Microsoft Learn</H><RefList refs={c.refs} />
      </article>
    </Screen></TermProvider>
  );
}
