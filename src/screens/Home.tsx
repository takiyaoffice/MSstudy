import { useState } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { Bar, IconButton, Screen } from '../components/ui';
import { QUESTIONS } from '../data';
import { go } from '../lib/router';
import { badges, daysToExam, fmtDuration, skillStats, streak, totalSec } from '../lib/stats';
import { useStore } from '../lib/store';
import { learnSummary } from '../lib/learnStats';
import { useLearn } from '../lib/learnStore';
import { ExamDateSheet } from './Settings';

const MENU: { to: string; icon: IconName; name: string; sub: string }[] = [
  { to: 'fields', icon: 'headset', name: '分野別演習', sub: '自由に問題を解く' },
  { to: 'mock', icon: 'clip', name: '模擬試験', sub: '時間を計って挑戦' },
  { to: 'wrong', icon: 'heart', name: '間違い復習', sub: '苦手問題を克服' },
  { to: 'bookmarks', icon: 'bookmark', name: 'ブックマーク', sub: '重要問題を確認' },
];
export function Home() {
  const st = useStore();
  const [dateOpen, setDateOpen] = useState(false);
  const all = skillStats(st, null); const left = daysToExam(st);
  const learn = learnSummary(useLearn());
  const recent = learn.recent[0];
  const dur = fmtDuration(totalSec(st))[0];
  return (
    <Screen tab="home">
      <header className="grid h-[calc(56px+env(safe-area-inset-top))] grid-cols-[48px_1fr_48px] items-center px-1 pt-[env(safe-area-inset-top)]">
        <span /><h1 className="text-center text-lg font-bold tracking-wide">SC-401 MASTER</h1><IconButton name="gear" label="設定" onClick={() => go('settings')} />
      </header>
      <div className="px-4 pb-5">
        <button type="button" onClick={() => setDateOpen(true)} className="card flex min-h-20 w-full items-center justify-between px-4 py-3 text-left">
          <span className="text-[15px] font-bold leading-relaxed">{left === null ? <>試験日が未設定です<br /><span className="text-[13px] font-normal text-sub">タップして設定</span></> : left > 0 ? <>試験まであと<br /><span className="text-xl">{left}</span> 日</> : left === 0 ? '今日が試験日です' : <>試験日を過ぎています<br /><span className="text-[13px] font-normal text-sub">タップして変更</span></>}</span>
          <Icon name="calendar" size={36} className="text-brandink" />
        </button>
        <section className="card mt-3 px-4 py-3">
          <h2 className="flex items-baseline justify-between text-[15px] font-bold">総合正答率<span className="text-xs font-normal text-sub">問題演習</span></h2>
          <p className="my-1 text-[34px] font-bold leading-tight">{all.n ? all.rate : '—'}<span className="ml-1 text-lg">%</span></p>
          <Bar value={all.rate} color="bg-ok" h="h-2" />
          <div className="mt-3 grid grid-cols-2 divide-x divide-line text-[13px]"><span>回答済み {all.answered}問</span><span className="pl-4">収録 {QUESTIONS.length}問</span></div>
        </section>
        <section className="card mt-3 px-4 pb-1 pt-3">
          <button type="button" onClick={() => go('learn')} className="flex w-full items-center gap-3 text-left">
            <Icon name="book" size={26} className="text-brandink" />
            <span className="min-w-0 flex-1"><span className="block text-[15px] font-bold">基礎学習コース</span><span className="mt-0.5 block text-[13px] text-sub">学習済み {learn.done}/{learn.total}テーマ・{learn.pct}%</span></span>
            <Icon name="next" size={18} className="text-sub" />
          </button>
          <div className="mb-1 mt-2.5"><Bar value={learn.pct} /></div>
          {recent && <button type="button" onClick={() => go(`lesson/${recent.id}`)} className="flex min-h-12 w-full items-center gap-2 border-b border-line text-left text-[13px]"><span className="shrink-0 text-sub">最近学習</span><span className="min-w-0 flex-1 truncate font-bold">{recent.title}</span><Icon name="next" size={16} className="text-sub" /></button>}
          <button type="button" onClick={() => go('terms')} className="flex min-h-12 w-full items-center gap-2 text-left text-[13px]"><Icon name="dict" size={18} className="text-brandink" /><span className="flex-1 font-bold">用語辞典</span><Icon name="next" size={16} className="text-sub" /></button>
        </section>
        <h2 className="mb-2 mt-5 flex items-baseline justify-between text-[15px] font-bold">学習記録<span className="text-xs font-normal text-sub">問題演習</span></h2>
        <div className="card grid grid-cols-3 divide-x divide-line py-3 text-center">
          {[['連続学習', streak(st), '日'], ['累計学習時間', dur.value, dur.unit], ['獲得バッジ', badges(st).filter((b) => b.got).length, '個']].map(([l, v, u]) => (
            <div key={l}><p className="text-[11px] text-sub">{l}</p><p className="mt-1 text-2xl font-bold">{v}<span className="ml-0.5 text-xs">{u}</span></p></div>))}
        </div>
        <h2 className="mb-2 mt-5 text-[15px] font-bold">クイックメニュー</h2>
        <div className="grid grid-cols-2 gap-3">
          {MENU.map((m) => (
            <button key={m.to} type="button" onClick={() => go(m.to)} className="min-h-[68px] rounded-lg border border-softline bg-soft px-2.5 py-2.5 text-brandink">
              <span className="flex items-center justify-center gap-1.5 text-sm font-bold"><Icon name={m.icon} size={19} fill={m.icon === 'bookmark'} />{m.name}</span>
              <span className="mt-1 block text-xs">{m.sub}</span>
            </button>))}
        </div>
      </div>
      {dateOpen && <ExamDateSheet onClose={() => setDateOpen(false)} />}
    </Screen>
  );
}
