import { useState } from 'react';
import { StartSheet } from '../components/StartSheet';
import { Icon } from '../components/Icon';
import { Bar, Button, Empty, Header, Screen } from '../components/ui';
import { QUESTION_MAP } from '../data';
import { EXAM, SKILLS } from '../data/exam';
import { go } from '../lib/router';
import { pct } from '../lib/stats';
import { setState, useStore } from '../lib/store';

function Trophy() {
  const dots = [['12', '20', '#2878d4'], ['34', '44', '#f5b93a'], ['58', '14', '#2e9d68'], ['70', '52', '#9cc3ee'], ['200', '18', '#2e9d68'], ['222', '46', '#2878d4'], ['178', '50', '#f5b93a'], ['246', '24', '#9cc3ee'], ['20', '70', '#2e9d68'], ['236', '72', '#f5b93a']];
  return <svg aria-hidden viewBox="0 0 260 92" className="mx-auto w-64">{dots.map(([x, y, c], i) => <rect key={i} x={x} y={y} width="5" height="5" fill={c} transform={`rotate(${i * 27} ${x} ${y})`} />)}<g fill="#f7b733" stroke="#dc951a" strokeWidth="2" strokeLinejoin="round"><path fill="none" strokeWidth="5" d="M106 20H92c0 16 6 25 20 27M154 20h14c0 16-6 25-20 27" /><path d="M105 10h50v18c0 18-10 30-25 30s-25-12-25-30Z" /><path d="M125 57h10v13h-10ZM114 70h32v9h-32Z" /></g></svg>;
}
export function ResultScreen({ id }: { id: string }) {
  const st = useStore();
  const [again, setAgain] = useState(false);
  const r = st.results.find((x) => x.id === id);
  if (!r) return <Screen tab="record"><Header title="採点結果" onBack={() => go('record')} /><div className="p-4"><Empty>この結果は保存されていません。</Empty></div></Screen>;
  const n = (s: string) => r.items.filter((i) => i.st === s).length;
  const ok = n('ok'); const total = r.items.length; const rate = pct(ok, total);
  const part = r.items.reduce((x, i) => x + (i.st === 'ng' ? i.score : 0), 0);
  const cats = SKILLS.map((s) => { const it = r.items.filter((i) => QUESTION_MAP[i.id]?.category === s.id); return { ...s, n: it.length, c: it.filter((i) => i.st === 'ok').length }; }).filter((c) => c.n);
  const retry = () => {
    if (r.kind === 'mock') return go('mock');
    if (st.practice && Object.keys(st.practice.answers).length) return setAgain(true);
    const ids = r.items.map((i) => i.id).filter((i) => QUESTION_MAP[i]);
    setState((s) => ({ ...s, practice: { kind: 'practice', title: r.title, ids, answers: {}, idx: 0, seed: s.settings.shuffle ? Math.random().toString(36).slice(2) : 'fixed', startedAt: Date.now(), sec: 0 } }));
    go('practice');
  };
  return (
    <Screen tab="stats" sticky={<div className="grid grid-cols-2 gap-3"><Button onClick={() => go(`review/${id}/0`)}>解説を確認する</Button><Button kind="outline" onClick={retry}>もう一度解く</Button></div>}>
      <Header title="採点結果" back="arrow" onBack={() => go('home')} />
      <div className="px-4 pb-6 text-center">
        <Trophy />
        <p className="text-[15px] font-bold">{r.kind === 'mock' ? '模擬試験' : `${total}問の演習`}が完了しました!</p>
        <p className="my-2 text-[44px] font-bold leading-tight">{ok} <span className="text-2xl">/ {total}問</span></p>
        <span className={`inline-block rounded-full px-5 py-1.5 text-sm font-bold text-white dark:text-bg ${rate >= 70 ? 'bg-ok' : 'bg-ng'}`}>正答率 {rate}%</span>
        <dl className="card mt-4 px-4 py-2 text-sm">
          {[['正解', ok], ['不正解', n('ng')], ['未回答', n('na')]].map(([l, v]) => <div key={l} className="flex justify-between py-1.5"><dt>{l}</dt><dd className="font-bold">{v}問</dd></div>)}
          {part > 0 && <div className="flex justify-between py-1.5"><dt>部分点(参考)</dt><dd className="font-bold">+{part.toFixed(1)}</dd></div>}
        </dl>
        {r.kind === 'mock' && <p className="mt-3 text-left text-xs leading-relaxed text-sub">本番の合格ラインは{EXAM.passingScore}/1000点の換算スコアです。上の正答率は本アプリ独自の集計で、本番のスコアとは一致しません。</p>}
        <div className="text-left">
          <h2 className="mb-2 mt-6 text-[15px] font-bold">分野別の正答率</h2>
          <div className="grid gap-3">{cats.map((c) => <div key={c.id}><div className="mb-1 flex justify-between gap-2 text-sm"><span>{c.name}</span><span className="shrink-0 font-bold">{pct(c.c, c.n)}%<span className="ml-1 text-xs font-normal text-sub">({c.c}/{c.n})</span></span></div><Bar value={pct(c.c, c.n)} /></div>)}</div>
          <h2 className="mb-2 mt-6 text-[15px] font-bold">問題ごとの正誤</h2>
          <div className="card divide-y divide-line">{r.items.map((it, i) => {
            const na = it.st === 'na';
            return <button key={it.id} type="button" onClick={() => go(`review/${id}/${i}`)} className="flex min-h-13 w-full items-center gap-3 px-3 py-2 text-left text-sm">
              <span className={`flex w-[72px] shrink-0 items-center gap-1 text-xs font-bold ${it.st === 'ok' ? 'text-ok' : na ? 'text-sub' : 'text-ng'}`}>{!na && <Icon name={it.st === 'ok' ? 'tick' : 'x'} size={16} />}{it.st === 'ok' ? '正解' : na ? '未回答' : '不正解'}</span>
              <span className="line-clamp-2 flex-1">{i + 1}. {QUESTION_MAP[it.id]?.question ?? '(更新で削除された問題)'}</span><Icon name="next" size={16} className="text-sub" /></button>;
          })}</div>
        </div>
      </div>
      {again && <StartSheet title={r.title} pool={r.items.map((i) => i.id).filter((i) => QUESTION_MAP[i])} onClose={() => setAgain(false)} />}
    </Screen>
  );
}
