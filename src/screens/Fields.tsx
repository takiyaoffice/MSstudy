import { useState } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { StartSheet } from '../components/StartSheet';
import { Bar, Header, IconButton, Screen } from '../components/ui';
import { QUESTIONS } from '../data';
import { EXAM } from '../data/exam';
import { go } from '../lib/router';
import { skillStats } from '../lib/stats';
import { useStore } from '../lib/store';

const ALL = { id: null, name: '全分野ミックス', icon: 'list' as IconName };
export function Fields() {
  const st = useStore();
  const [sel, setSel] = useState<{ id: string | null; name: string } | null>(null);
  const row = (f: { id: string | null; name: string; icon: IconName }) => {
    const s = skillStats(st, f.id);
    return (
      <button key={f.id ?? 'all'} type="button" disabled={!s.total} onClick={() => setSel(f)} className="card flex w-full items-center gap-4 px-4 py-3 text-left disabled:opacity-50">
        <Icon name={f.icon} size={30} className="text-brandink" />
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold leading-snug">{f.name}</span>
          <span className="my-1 flex justify-between text-[13px]"><span>正答率 {s.n ? `${s.rate}%` : '—'}</span><span className="text-sub">回答済み {s.answered}/{s.total}問</span></span>
          <Bar value={s.total ? (s.answered / s.total) * 100 : 0} />
        </span>
      </button>
    );
  };
  return (
    <Screen tab="home">
      <Header title="分野別演習" onBack={() => go('home')} right={<IconButton name="more" label="全分野から出題" onClick={() => setSel(ALL)} />} />
      <div className="px-4 pb-6">
        <p className="mb-1 mt-2 text-sm">分野を選択してください</p>
        {EXAM.domains.map((d) => (
          <section key={d.id}><h2 className="mb-2 mt-4 flex justify-between gap-2 text-[13px] font-bold text-sub"><span>{d.name}</span><span className="shrink-0 font-normal">出題比率 {d.weight[0]}–{d.weight[1]}%</span></h2><div className="grid gap-2.5">{d.skills.map(row)}</div></section>))}
        <h2 className="mb-2 mt-4 text-[13px] font-bold text-sub">その他</h2>{row(ALL)}
      </div>
      {sel && <StartSheet title={sel.name} pool={QUESTIONS.filter((q) => !sel.id || q.category === sel.id).map((q) => q.id)} onClose={() => setSel(null)} />}
    </Screen>
  );
}
