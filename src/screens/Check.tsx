import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Bar, Button, Header, Screen } from '../components/ui';
import { LESSONS, LESSON_MAP } from '../data/learn';
import { seeded } from '../lib/engine';
import { PASS_RATE, saveCheck, useLearn } from '../lib/learnStore';
import { go } from '../lib/router';
import { LearnFields } from './Learn';
import { SECTION } from './Lesson';

/** 途中で教材を見に戻っても続きから再開できるよう、アプリを開いている間は解答を残す */
interface Draft { seed: string; at: number; picks: string[] }
const drafts = new Map<string, Draft>();
const fresh = (): Draft => ({ seed: String(Math.random()), at: 0, picks: [] });

export function CheckScreen({ id }: { id: string }) {
  const l = LESSON_MAP[id];
  const [d, setD] = useState(() => drafts.get(id) ?? fresh());
  const [sel, setSel] = useState<string | null>(null);
  const best = useLearn().lessons[id]?.check;
  if (!l) return <LearnFields />;
  const up = (n: Draft) => { drafts.set(id, n); setD(n); };
  const total = l.check.length;
  const isOk = (i: number) => !!l.check[i].choices.find((c) => c.label === d.picks[i])?.correct;
  const right = l.check.filter((_, i) => isOk(i)).length;
  const next = LESSONS[LESSONS.indexOf(l) + 1];
  const top = () => window.scrollTo(0, 0);

  if (d.at >= total) {
    const rate = Math.round((right / total) * 100);
    return (
      <Screen tab="home">
        <Header title="チェックの結果" back="arrow" onBack={() => go(`lesson/${id}`)} />
        <div className="px-4 pb-6">
          <p className="mt-3 text-center text-sm">{l.title}</p>
          <p className="mt-2 text-center text-4xl font-bold">{right}<span className="text-xl"> / {total}問</span></p>
          <p className="mt-2 text-center"><span className={`inline-block rounded-full px-4 py-1 text-sm font-bold ${rate >= PASS_RATE ? 'bg-oksoft text-ok' : 'bg-ngsoft text-ng'}`}>正答率 {rate}%</span></p>
          <p className="mt-4 text-center text-sm leading-relaxed">{rate >= PASS_RATE ? 'よく理解できています。' : `目安の${PASS_RATE}%に届きませんでした。間違えた問題の内容を読み直すのがおすすめです。このまま次へ進むこともできます。`}</p>
          {best && best.tries > 1 && <p className="mt-1 text-center text-xs text-sub">{best.tries}回目・最高 {best.best}/{best.total}問</p>}
          <ul className="card mt-5 divide-y divide-line px-4">{l.check.map((q, i) => <li key={q.question} className="py-3 text-sm leading-relaxed"><p className="flex gap-2"><Icon name={isOk(i) ? 'tick' : 'x'} size={18} className={`mt-0.5 ${isOk(i) ? 'text-ok' : 'text-ng'}`} /><span className="sr-only">{isOk(i) ? '正解' : '不正解'}</span><span>{q.question}</span></p>
            {!isOk(i) && <p className="mt-1 pl-[26px]"><span className="block text-ok">正解:{q.choices.find((c) => c.correct)!.label}</span><button type="button" onClick={() => go(`lesson/${id}/${q.section}`)} className="min-h-11 font-bold text-brandink underline underline-offset-4">「{SECTION[q.section]}」を読み直す</button></p>}</li>)}</ul>
          <div className="mt-5 grid gap-2">
            {next && <Button onClick={() => go(`lesson/${next.id}`)}><span className="truncate">次のテーマ:{next.title}</span></Button>}
            <Button kind="outline" onClick={() => { up(fresh()); setSel(null); top(); }}>もう一度解く</Button>
            <Button kind="gray" onClick={() => go('learn')}>基礎学習トップへ</Button>
          </div>
        </div>
      </Screen>
    );
  }
  const q = l.check[d.at];
  const answered = d.picks.length > d.at;
  const pick = answered ? d.picks[d.at] : sel;
  const ok = answered && isOk(d.at);
  const proceed = () => {
    if (d.at + 1 >= total) { saveCheck(id, right, total); }
    up({ ...d, at: d.at + 1 }); setSel(null); top();
  };
  return (
    <Screen tab="home" sticky={answered ? <Button className="w-full" onClick={proceed}>{d.at + 1 < total ? '次の問題' : '結果を見る'}</Button> : <Button className="w-full" disabled={!sel} onClick={() => up({ ...d, picks: [...d.picks, sel!] })}>回答する</Button>}>
      <Header title="理解度チェック" back="arrow" onBack={() => go(`lesson/${id}`)} />
      <div className="px-4 pb-6">
        <div className="flex items-center gap-3 text-sm font-bold"><Bar value={((d.at + (answered ? 1 : 0)) / total) * 100} /><span className="shrink-0">{d.at + 1} / {total}</span></div>
        <p className="mt-4"><span className="rounded-full bg-soft px-3 py-1 text-xs font-bold text-brandink">{q.kind}</span></p>
        <h2 className="mt-3 text-[17px] font-bold leading-relaxed">{q.question}</h2>
        {answered && <p role="status" className={`mt-4 flex items-center gap-2 text-lg font-bold ${ok ? 'text-ok' : 'text-ng'}`}><Icon name={ok ? 'tick' : 'x'} />{ok ? '正解です' : '不正解です'}</p>}
        <div role="radiogroup" aria-label="選択肢" className="mt-4 grid gap-3">{seeded(q.choices, d.seed + d.at).map((c, i) => {
          const on = pick === c.label;
          const tone = !answered ? (on ? 'border-brand bg-soft' : 'border-line bg-card') : c.correct ? 'border-ok/60 bg-oksoft' : on ? 'border-ng/60 bg-ngsoft' : 'border-line bg-card';
          return (
            <button key={c.label} type="button" role="radio" aria-checked={on} disabled={answered} onClick={() => setSel(c.label)} className={`flex min-h-14 w-full gap-3 rounded-lg border px-3 py-3 text-left ${tone}`}>
              <span className={`grid size-6 shrink-0 place-items-center rounded-full border text-xs font-bold ${on && !answered ? 'border-brand bg-brand text-white' : 'border-current text-sub'}`}>{'ABCD'[i]}</span>
              <span className="min-w-0 text-[15px] leading-relaxed">{c.label}{answered && <span className="mt-1.5 block text-[13px]"><b className={c.correct ? 'text-ok' : 'text-ng'}>{c.correct ? '正解の理由' : '違う理由'}</b>{on && <b className="ml-2 text-sub">あなたの回答</b>}<span className="mt-0.5 block">{c.why}</span></span>}</span>
            </button>);
        })}</div>
        {answered && <button type="button" onClick={() => go(`lesson/${id}/${q.section}`)} className="mt-4 flex min-h-12 w-full items-center gap-2 rounded-lg border border-softline bg-soft px-3 text-left text-sm font-bold text-brandink"><Icon name="book" size={18} /><span className="flex-1">教材の「{SECTION[q.section]}」を見る</span><Icon name="next" size={16} /></button>}
      </div>
    </Screen>
  );
}
