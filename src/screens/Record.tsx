import { Icon } from '../components/Icon';
import { Empty, Header, Screen } from '../components/ui';
import { go } from '../lib/router';
import { badges, fmtDuration, pct, streak, studyDays, totalSec } from '../lib/stats';
import { useStore } from '../lib/store';

export const Dur = ({ sec }: { sec: number }) => <>{fmtDuration(sec).map((p) => <span key={p.unit}>{p.value}<span className="text-xs">{p.unit}</span></span>)}</>;
export function Record() {
  const st = useStore();
  const bs = badges(st);
  return (
    <Screen tab="record">
      <Header title="学習記録" />
      <div className="px-4 pb-6">
        <div className="card grid grid-cols-3 divide-x divide-line py-3 text-center">
          {[['学習日数', <>{studyDays(st)}<span className="text-xs">日</span></>], ['連続学習', <>{streak(st)}<span className="text-xs">日</span></>], ['累計学習時間', <Dur sec={totalSec(st)} />]].map(([l, v]) => <div key={l as string}><p className="text-[11px] text-sub">{l}</p><p className="mt-1 text-xl font-bold">{v}</p></div>)}
        </div>
        <h2 className="mb-2 mt-5 text-[15px] font-bold">達成バッジ({bs.filter((b) => b.got).length}/{bs.length})</h2>
        <div className="grid grid-cols-2 gap-2.5">{bs.map((b) => <div key={b.id} className={`card flex items-center gap-2.5 p-3 ${b.got ? '' : 'opacity-55'}`}><Icon name="medal" size={28} className={b.got ? 'text-warn' : 'text-sub'} /><div><p className="text-[13px] font-bold">{b.name}</p><p className="text-[11px] leading-snug text-sub">{b.got ? '獲得済み' : b.desc}</p></div></div>)}</div>
        <h2 className="mb-2 mt-5 text-[15px] font-bold">演習の履歴</h2>
        {!st.results.length ? <Empty>採点した演習がここに表示されます。</Empty> : <div className="card divide-y divide-line">{st.results.map((r) => {
          const ok = r.items.filter((i) => i.st === 'ok').length;
          return <button key={r.id} type="button" onClick={() => go(`result/${r.id}`)} className="flex min-h-14 w-full items-center gap-3 px-3 py-2.5 text-left"><span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{r.title}</span><span className="text-xs text-sub">{new Date(r.at).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span></span><span className="text-right text-sm font-bold">{ok}/{r.items.length}問<span className="block text-xs font-normal text-sub">{pct(ok, r.items.length)}%</span></span><Icon name="next" size={16} className="text-sub" /></button>;
        })}</div>}
      </div>
    </Screen>
  );
}
