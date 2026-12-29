import { useState } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { Button, Header, Screen, Sheet } from '../components/ui';
import { QUESTIONS } from '../data';
import { EXAM } from '../data/exam';
import { buildMock, isAnswered } from '../lib/engine';
import { QUESTION_MAP } from '../data';
import { go } from '../lib/router';
import { setState, useStore } from '../lib/store';

export function Mock() {
  const st = useStore();
  const [ask, setAsk] = useState(false);
  const n = Math.min(EXAM.mock.questions, QUESTIONS.length);
  const m = st.mock;
  const rows: [IconName, string, string][] = [['check', '出題数', `${n}問`], ['clock', '制限時間', `${EXAM.mock.minutes}分`], ['cards', '出題形式', '単一選択・複数選択・ドラッグ&ドロップ・ケーススタディ'], ['shield', '採点方式', '試験終了後に採点']];
  const start = () => { setState((s) => ({ ...s, mock: buildMock() })); go('exam'); };
  return (
    <Screen tab="home">
      <Header title="模擬試験" back="arrow" onBack={() => go('home')} />
      <div className="px-4 pb-6">
        <h2 className="mt-2 text-xl font-bold">全{n}問</h2>
        <p className="mt-2 text-sm leading-relaxed">本番を想定した模擬試験です。全分野から公式の出題比率をもとにランダムに出題されます。</p>
        <dl className="my-5 grid gap-5">{rows.map(([i, l, v]) => <div key={l} className="flex items-start gap-3 text-[15px]"><Icon name={i} /><dt className="w-24 shrink-0">{l}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
        {m ? <div className="grid gap-2"><p className="text-sm text-sub">受験中の試験があります(回答済み {m.ids.filter((i) => isAnswered(QUESTION_MAP[i], m.answers[i])).length}/{m.ids.length}問)。画面を閉じている間も残り時間は減ります。</p><Button onClick={() => go('exam')}>試験を再開する</Button><Button kind="outline" onClick={() => setAsk(true)}>新しく始める</Button></div>
          : <Button className="w-full" onClick={start}>試験を開始する</Button>}
        <p className="mt-5 text-xs leading-relaxed text-sub">制限時間は公式の試験時間({EXAM.mock.minutes}分)に合わせています。問題数は公式に固定値が公表されていないため、本アプリ独自の設定です。画面や出題形式の構成も本番とは異なります。</p>
      </div>
      {ask && <Sheet title="受験中の試験を破棄しますか?" onClose={() => setAsk(false)}><p className="mb-4 text-sm text-sub">現在の回答は採点されずに削除されます。</p><Button className="w-full" onClick={start}>破棄して新しく始める</Button></Sheet>}
    </Screen>
  );
}
