import { useState } from 'react';
import { buildPractice, ORDER_LABEL, type OrderMode } from '../lib/engine';
import { go } from '../lib/router';
import { setState, useStore, type Session } from '../lib/store';
import { Button, Sheet, SheetItem } from './ui';

/** 出題順を選んで演習を開始する。途中の演習があれば再開か破棄かを確認する */
export function StartSheet({ title, pool, onClose }: { title: string; pool: string[]; onClose: () => void }) {
  const st = useStore();
  const [pending, setPending] = useState<Session | null>(null);
  const count = { unanswered: pool.filter((i) => !st.q[i]).length, wrong: pool.filter((i) => st.q[i]?.last === 0).length, random: pool.length };
  const begin = (s: Session) => { setState((x) => ({ ...x, practice: s })); go('practice'); };
  const start = (mode: OrderMode) => {
    const s = buildPractice(st, { title, pool, mode });
    if (!s) return;
    if (st.practice && Object.keys(st.practice.answers).length) setPending(s); else begin(s);
  };
  if (pending) return (
    <Sheet title="途中の演習があります" onClose={onClose}>
      <p className="mb-4 text-sm leading-relaxed text-sub">「{st.practice?.title}」が採点前です。新しく始めると、途中の回答は破棄されます。</p>
      <div className="grid gap-2"><Button onClick={() => go('practice')}>前回の続きから</Button><Button kind="outline" onClick={() => begin(pending)}>新しく始める</Button></div>
    </Sheet>
  );
  return (
    <Sheet title={title} onClose={onClose}>
      <p className="mb-2 text-sm text-sub">出題順を選んでください(1回10問)</p>
      {(Object.keys(ORDER_LABEL) as OrderMode[]).map((m) => <SheetItem key={m} sub={`対象 ${count[m]}問`} disabled={!count[m]} onClick={() => start(m)}>{ORDER_LABEL[m]}</SheetItem>)}
    </Sheet>
  );
}
