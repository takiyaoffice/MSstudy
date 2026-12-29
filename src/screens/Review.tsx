import { useState } from 'react';
import { CaseBox, Explanation, TypeChip } from '../components/QuestionParts';
import { StartSheet } from '../components/StartSheet';
import { Icon } from '../components/Icon';
import { Button, Empty, Header, IconButton, Screen, Segment } from '../components/ui';
import { QUESTION_MAP } from '../data';
import { skillName } from '../data/exam';
import { score, isAnswered, wrongIds } from '../lib/engine';
import { go } from '../lib/router';
import { toggleBookmark, useStore, type ResultItem } from '../lib/store';
import { useStudyTimer } from '../lib/useStudyTimer';

function Body({ item, seed }: { item: ResultItem; seed: string }) {
  const st = useStore();
  const q = QUESTION_MAP[item.id];
  if (!q) return <Empty>この問題は更新により削除されました。</Empty>;
  const saved = st.bookmarks.includes(q.id);
  const tone = item.st === 'ok' ? 'border-ok bg-oksoft text-ok' : item.st === 'ng' ? 'border-ng bg-ngsoft text-ng' : 'border-line bg-card text-sub';
  return <>
    <div className="flex items-center gap-2"><span className={`rounded-full border px-3 py-0.5 text-xs font-bold ${tone}`}>{item.st === 'ok' ? '正解' : item.st === 'ng' ? '不正解' : '未回答'}</span>{item.st === 'ng' && item.score > 0 && <span className="text-xs text-sub">部分点 {Math.round(item.score * 100)}%</span>}<span className="flex-1" /><IconButton name="bookmark" label={saved ? 'ブックマークを外す' : 'ブックマークに追加'} active={saved} onClick={() => toggleBookmark(q.id)} /></div>
    <TypeChip q={q} /><span className="ml-2 text-xs text-sub">{skillName(q.category)}</span>
    {q.caseId && <CaseBox id={q.caseId} />}
    <h2 className="mt-3 whitespace-pre-line text-base font-bold leading-[1.75]">{q.question}</h2>
    <Explanation q={q} a={item.a} seed={seed} />
  </>;
}

type Filter = 'all' | 'ok' | 'ng';
/** 採点結果からの解説。絞り込みは問題番号を保ったまま前後移動だけを変える */
export function Review({ id, index: asked }: { id: string; index: number }) {
  const st = useStore();
  const [f, setF] = useState<Filter>('all');
  useStudyTimer();
  const r = st.results.find((x) => x.id === id);
  if (!r) return <Screen tab="record"><Header title="解説" onBack={() => go('record')} /><div className="p-4"><Empty>この結果は保存されていません。</Empty></div></Screen>;
  const match = (i: ResultItem, k: Filter) => k === 'all' || (k === 'ok' ? i.st === 'ok' : i.st !== 'ok');
  const list = r.items.map((_, i) => i).filter((i) => match(r.items[i], f));
  const index = list.includes(asked) || !list.length ? Math.min(asked, r.items.length - 1) : list[0];
  const pos = list.indexOf(index);
  const move = (i: number) => go(`review/${id}/${i}`, true);
  const choose = (k: Filter) => { setF(k); const l = r.items.findIndex((i) => match(i, k)); if (l >= 0 && !match(r.items[index], k)) move(l); };
  return (
    <Screen tab="stats">
      <Header title="解説" onBack={() => go(`result/${id}`)} />
      <div className="px-4 pb-8">
        <div className="mb-2 flex items-center justify-between">
          <span className={pos > 0 ? '' : 'invisible'}><IconButton name="back" label="前の解説" onClick={() => move(list[pos - 1])} /></span><span className="font-bold">{index + 1} / {r.items.length}</span>
          <span className={pos >= 0 && pos < list.length - 1 ? '' : 'invisible'}><IconButton name="next" label="次の解説" onClick={() => move(list[pos + 1])} /></span>
        </div>
        <div className="mb-3"><Segment value={f} onChange={choose} items={[{ id: 'all', label: 'すべて', tone: 'bg-soft text-brandink ring-1 ring-brandink' }, { id: 'ok', label: '正解', tone: 'bg-oksoft text-ok ring-1 ring-ok' }, { id: 'ng', label: '不正解', tone: 'bg-ngsoft text-ng ring-1 ring-ng' }]} /></div>
        {pos < 0 ? <Empty>該当する問題はありません。</Empty> : <Body item={r.items[index]} seed={r.seed} />}
      </div>
    </Screen>
  );
}

export function QuestionList({ kind }: { kind: 'wrong' | 'bookmarks' }) {
  const st = useStore();
  const [start, setStart] = useState(false);
  const title = kind === 'wrong' ? '間違い復習' : 'ブックマーク';
  const ids = (kind === 'wrong' ? wrongIds(st) : st.bookmarks).filter((i) => QUESTION_MAP[i]);
  return (
    <Screen tab="home" sticky={ids.length > 0 && <Button className="w-full" onClick={() => setStart(true)}>この一覧から演習する</Button>}>
      <Header title={title} onBack={() => go('home')} />
      <div className="px-4 pb-6">
        {!ids.length ? <Empty>{kind === 'wrong' ? '直近の回答で間違えた問題はありません。もう一度解いて正解すると、この一覧から外れます。' : '問題画面のしおりアイコンで追加できます。'}</Empty> : <>
          <p className="mb-2 mt-2 text-sm">{ids.length}問</p>
          <div className="card divide-y divide-line">{ids.map((i) => <button key={i} type="button" onClick={() => go(`question/${kind}/${i}`)} className="flex min-h-14 w-full items-center gap-3 px-3 py-2.5 text-left"><span className="flex-1"><span className="block text-xs text-brandink">{skillName(QUESTION_MAP[i].category)}</span><span className="line-clamp-2 text-sm">{QUESTION_MAP[i].question}</span></span><Icon name="next" size={16} className="text-sub" /></button>)}</div></>}
      </div>
      {start && <StartSheet title={title} pool={ids} onClose={() => setStart(false)} />}
    </Screen>
  );
}
export function QuestionDetail({ from, id }: { from: string; id: string }) {
  const st = useStore();
  useStudyTimer();
  const q = QUESTION_MAP[id]; const s = st.q[id];
  const sc = q ? score(q, s?.a) : 0;
  const locked = q && !s; // 未回答の問題は、答えを見る前に解けるよう確認を挟む
  const [open, setOpen] = useState(false);
  return <Screen tab="home"><Header title="解説" onBack={() => go(from)} /><div className="px-4 pb-8">
    {locked && !open ? <div className="grid gap-3"><p className="card p-4 text-sm leading-relaxed">まだ採点されていない問題です。解説を開くと正解が表示されます。</p><Button kind="outline" onClick={() => setOpen(true)}>解説を表示する</Button></div>
      : <Body item={{ id, a: s?.a, score: sc, st: !q || !isAnswered(q, s?.a) ? 'na' : sc === 1 ? 'ok' : 'ng' }} seed={s?.seed ?? 'fixed'} />}
  </div></Screen>;
}
