import { useEffect, useState } from 'react';
import { CaseBox, TypeChip } from '../components/QuestionParts';
import { MatchBoard } from '../components/MatchBoard';
import { Bar, Button, Header, IconButton, Screen, Sheet, SheetItem } from '../components/ui';
import { QUESTION_MAP } from '../data';
import type { Answer } from '../data/types';
import { grade, isAnswered, seeded } from '../lib/engine';
import { go } from '../lib/router';
import { play } from '../lib/sound';
import { commitResult, getState, patchSession, setState, toggleBookmark, useStore, type Session } from '../lib/store';
import { useStudyTimer } from '../lib/useStudyTimer';

/** 演習と模擬試験で共通の回答画面。回答中は正誤を一切表示しない */
export function Play({ kind }: { kind: Session['kind'] }) {
  const st = useStore();
  const ses = st[kind];
  const [sheet, setSheet] = useState<'menu' | 'list' | 'finish' | null>(null);
  const [now, setNow] = useState(Date.now());
  useStudyTimer(kind);

  const finish = () => {
    const cur = getState()[kind];
    if (!cur) return;
    const id = commitResult(kind, grade(cur));
    play('finish');
    if (id) go(`result/${id}`, true);
  };
  const endAt = ses?.endAt;
  useEffect(() => {
    if (!endAt) return;
    const tick = () => { setNow(Date.now()); if (Date.now() >= endAt) finish(); };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endAt]);
  useEffect(() => { if (!getState()[kind] && location.hash === (kind === 'mock' ? '#/exam' : '#/practice')) go(kind === 'mock' ? 'mock' : 'fields', true); }, [kind]);
  if (!ses) return null;

  const q = QUESTION_MAP[ses.ids[ses.idx]];
  const ans = ses.answers[q.id];
  const total = ses.ids.length; const last = ses.idx === total - 1;
  const blank = ses.ids.filter((id) => !isAnswered(QUESTION_MAP[id], ses.answers[id])).length;
  const move = (i: number) => { patchSession(kind, (s) => ({ ...s, idx: i })); setSheet(null); window.scrollTo(0, 0); };
  const setAns = (a: Answer | undefined) => patchSession(kind, (s) => {
    const answers = { ...s.answers };
    if (!a || Object.keys(a).length === 0) delete answers[q.id]; else answers[q.id] = a;
    return { ...s, answers };
  });
  const pick = (id: string) => {
    const cur = (ans as string[] | undefined) ?? [];
    setAns(q.type === 'single' ? [id] : cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
    play('tap');
  };
  const left = endAt ? Math.max(0, Math.ceil((endAt - now) / 1000)) : 0;
  const saved = st.bookmarks.includes(q.id);

  return (
    <Screen tab="home" sticky={<div className="flex justify-between gap-3">
      <Button kind="gray" className="w-[46%]" disabled={ses.idx === 0} onClick={() => move(ses.idx - 1)}>前の問題</Button>
      <Button className="w-[46%]" onClick={() => (last ? setSheet('finish') : move(ses.idx + 1))}>{last ? '採点する' : '次の問題'}</Button>
    </div>}>
      <Header title={kind === 'mock' ? '模擬試験' : '問題演習'} onBack={() => go(kind === 'mock' ? 'mock' : 'fields')} right={<IconButton name="more" label="メニュー" onClick={() => setSheet('menu')} />} />
      <div className="px-4 pb-6">
        <div className="flex items-center gap-3">
          <Bar value={((ses.idx + 1) / total) * 100} h="h-1" /><span className="shrink-0 text-[15px] font-bold">{ses.idx + 1} / {total}</span>
          {endAt && <span role="timer" className={`shrink-0 rounded-md border px-2 py-1 text-sm font-bold tabular-nums ${left < 300 ? 'border-ng text-ng' : 'border-brandink text-brandink'}`}><span className="mr-1 text-[10px] font-normal">残り</span>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>}
          <IconButton name="bookmark" label={saved ? 'ブックマークを外す' : 'ブックマークに追加'} active={saved} onClick={() => toggleBookmark(q.id)} />
        </div>
        <TypeChip q={q} />
        {q.caseId && <CaseBox id={q.caseId} />}
        <h2 className="mb-4 mt-3 whitespace-pre-line text-base font-bold leading-[1.75]">{q.question}</h2>
        {q.type === 'drag-and-drop'
          ? <MatchBoard key={q.id} items={seeded(q.items, ses.seed + q.id + 'i')} targets={seeded(q.targets, ses.seed + q.id + 't')} value={(ans as Record<string, string>) ?? {}} onChange={setAns} />
          : <div role={q.type === 'single' ? 'radiogroup' : 'group'} aria-label="選択肢" className="grid gap-3">
            {seeded(q.choices, ses.seed + q.id).map((c, i) => {
              const on = (ans as string[] | undefined)?.includes(c.id) ?? false;
              return <button key={c.id} type="button" role={q.type === 'single' ? 'radio' : 'checkbox'} aria-checked={on} onClick={() => pick(c.id)} className={`flex min-h-16 items-center gap-3 rounded-lg border px-3 py-3 text-left text-[15px] leading-relaxed ${on ? 'border-brandink bg-soft font-bold text-brandink' : 'border-line bg-card'}`}>
                <span className={`grid size-6 shrink-0 place-items-center border text-xs font-bold ${q.type === 'single' ? 'rounded-full' : 'rounded'} ${on ? 'border-brand bg-brand text-white' : 'border-sub'}`}>{'ABCDEFG'[i]}</span>{c.label}</button>;
            })}
          </div>}
      </div>
      {sheet === 'menu' && <Sheet title="メニュー" onClose={() => setSheet(null)}>
        <SheetItem sub={`未回答 ${blank}問`} onClick={() => setSheet('list')}>回答状況を確認</SheetItem>
        <SheetItem disabled={!ans} onClick={() => { setAns(undefined); setSheet(null); }}>この問題の回答を取り消す</SheetItem>
        <SheetItem onClick={() => setSheet('finish')}>終了して採点する</SheetItem>
        <SheetItem sub="回答は採点されず、履歴にも残りません" onClick={() => { setState((s) => ({ ...s, [kind]: null })); go('home', true); }}>破棄してホームへ戻る</SheetItem>
      </Sheet>}
      {sheet === 'list' && <Sheet title={`回答状況(未回答 ${blank}問)`} onClose={() => setSheet(null)}>
        <div className="grid grid-cols-6 gap-2 pt-1">{ses.ids.map((id, i) => {
          const done = isAnswered(QUESTION_MAP[id], ses.answers[id]);
          return <button key={id} type="button" aria-label={`${i + 1}問目 ${done ? '回答済み' : '未回答'}`} onClick={() => move(i)} className={`h-11 rounded-md border text-sm font-bold ${done ? 'border-brand bg-brand text-white' : 'border-line bg-card'} ${i === ses.idx ? 'ring-2 ring-warn' : ''}`}>{i + 1}</button>;
        })}</div>
        <p className="mt-3 text-xs text-sub">青が回答済み、枠線のみが未回答です。</p>
      </Sheet>}
      {sheet === 'finish' && <Sheet title={kind === 'mock' ? '試験を終了しますか?' : '採点しますか?'} onClose={() => setSheet(null)}>
        <p className="mb-4 text-sm leading-relaxed text-sub">{blank ? `未回答が${blank}問あります。未回答は不正解と同じく得点になりません。` : 'すべての問題に回答済みです。'}</p>
        <div className="grid gap-2"><Button onClick={finish}>採点する</Button>{blank > 0 && <Button kind="outline" onClick={() => move(ses.ids.findIndex((id) => !isAnswered(QUESTION_MAP[id], ses.answers[id])))}>未回答の問題に戻る</Button>}</div>
      </Sheet>}
    </Screen>
  );
}
