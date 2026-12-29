import { useState } from 'react';
import { Bar, Header, IconButton, Screen, Segment } from '../components/ui';
import { SKILLS } from '../data/exam';
import { pct, skillStats, streak, studyDays } from '../lib/stats';
import { addDays, dayKey, useStore, type AppState } from '../lib/store';
import { Dur } from './Record';

type Span = 'day' | 'week' | 'month' | 'all';
interface Pt { label: string; full: string; sec: number; n: number; c: number }
const md = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}`;
const jp = (d: Date) => `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;

function series(st: AppState, span: Span, off: number): { title: string; pts: Pt[] } {
  const now = new Date();
  const day = (d: Date): Pt => { const s = st.days[dayKey(d)]; return { label: md(d), full: md(d), sec: s?.sec ?? 0, n: s?.n ?? 0, c: s?.c ?? 0 }; };
  if (span === 'day') {
    const d = addDays(now, off); const h = st.days[dayKey(d)]?.h ?? {};
    return { title: jp(d), pts: Array.from({ length: 8 }, (_, i) => {
      const p: Pt = { label: `${i * 3}時`, full: `${i * 3}〜${i * 3 + 3}時`, sec: 0, n: 0, c: 0 };
      for (let k = i * 3; k < i * 3 + 3; k++) { const v = h[k]; if (v) { p.sec += v[0]; p.n += v[1]; p.c += v[2]; } }
      return p;
    }) };
  }
  if (span === 'week') {
    const s = addDays(now, -now.getDay() + off * 7);
    return { title: `${jp(s)}〜${md(addDays(s, 6))}`, pts: Array.from({ length: 7 }, (_, i) => day(addDays(s, i))) };
  }
  if (span === 'month') {
    const s = new Date(now.getFullYear(), now.getMonth() + off, 1);
    const len = new Date(s.getFullYear(), s.getMonth() + 1, 0).getDate();
    return { title: `${s.getFullYear()}年${s.getMonth() + 1}月`, pts: Array.from({ length: len }, (_, i) => day(addDays(s, i))) };
  }
  const keys = Object.keys(st.days).sort();
  const first = keys[0] ? new Date(+keys[0].slice(0, 4), +keys[0].slice(5, 7) - 1, 1) : now;
  const len = Math.max(6, (now.getFullYear() - first.getFullYear()) * 12 + now.getMonth() - first.getMonth() + 1);
  return { title: '全期間(月ごと)', pts: Array.from({ length: len }, (_, i) => {
    const m = new Date(now.getFullYear(), now.getMonth() - len + 1 + i, 1);
    const p: Pt = { label: `${m.getMonth() + 1}月`, full: `${m.getFullYear()}年${m.getMonth() + 1}月`, sec: 0, n: 0, c: 0 };
    for (const k of keys) if (k.startsWith(dayKey(m).slice(0, 7))) { const v = st.days[k]; p.sec += v.sec; p.n += v.n; p.c += v.c; }
    return p;
  }) };
}

function Chart({ pts, metric }: { pts: Pt[]; metric: 'n' | 'min' }) {
  const [sel, setSel] = useState<number | null>(null);
  const W = 340, H = 200, L = 28, R = 30, T = 10, B = 24;
  const val = (p: Pt) => (metric === 'n' ? p.n : Math.round(p.sec / 60));
  const peak = Math.max(...pts.map(val));
  const step = [5, 10, 15, 25, 50, 100, 250, 500, 1000, 2500, 5000].find((s) => s * 4 >= peak) ?? Math.ceil(peak / 4);
  const top = step * 4;
  const bw = (W - L - R) / pts.length;
  const y = (v: number, max: number) => T + (H - T - B) * (1 - v / max);
  const line = pts.map((p, i) => ({ p, i })).filter(({ p }) => p.n > 0).map(({ p, i }) => ({ x: L + bw * (i + 0.5), y: y(pct(p.c, p.n), 100) }));
  const every = Math.ceil(pts.length / 8);
  const s = sel !== null ? pts[sel] : null;
  return (
    <div>
      <p className="min-h-5 text-xs text-sub" aria-live="polite">{s ? `${s.full}:${s.n}問・${Math.round(s.sec / 60)}分・正答率 ${s.n ? `${pct(s.c, s.n)}%` : '—'}` : '棒をタップすると詳細を表示します'}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="期間内の学習量と正答率の推移">
        {[0, 1, 2, 3, 4].map((i) => <g key={i}><line x1={L} x2={W - R} y1={y(i, 4)} y2={y(i, 4)} stroke="var(--c-line)" /><text x={L - 5} y={y(i, 4) + 3} textAnchor="end" fontSize="10" fill="var(--c-sub)">{step * i}</text>{i % 2 === 0 && <text x={W - R + 5} y={y(i, 4) + 3} fontSize="10" fill="var(--c-sub)">{i * 25}</text>}</g>)}
        {pts.map((p, i) => { const v = val(p); const w = Math.min(18, bw * 0.6); return <g key={i}><rect x={L + bw * (i + 0.5) - w / 2} width={w} y={y(v, top)} height={H - B - y(v, top)} rx="1.5" fill={sel === i ? 'var(--c-brand)' : 'var(--c-bar)'} />{i % every === 0 && <text x={L + bw * (i + 0.5)} y={H - 8} textAnchor="middle" fontSize="10" fill="var(--c-sub)">{p.label}</text>}</g>; })}
        <polyline points={line.map((l) => `${l.x},${l.y}`).join(' ')} fill="none" stroke="var(--c-ok)" strokeWidth="2" />
        {line.map((l) => <circle key={l.x} cx={l.x} cy={l.y} r="3" fill="var(--c-ok)" />)}
        {pts.map((p, i) => <rect key={i} x={L + bw * i} y={T} width={bw} height={H - T} fill="transparent" onClick={() => setSel(sel === i ? null : i)} style={{ cursor: 'pointer' }}><title>{p.full}</title></rect>)}
      </svg>
    </div>
  );
}

export function Stats() {
  const st = useStore();
  const [span, setSpan] = useState<Span>('week');
  const [off, setOff] = useState(0);
  const [metric, setMetric] = useState<'n' | 'min'>('n');
  const { title, pts } = series(st, span, off);
  const sum = pts.reduce((a, p) => ({ sec: a.sec + p.sec, n: a.n + p.n, c: a.c + p.c }), { sec: 0, n: 0, c: 0 });
  const all = skillStats(st, null);
  return (
    <Screen tab="stats">
      <Header title="統計" />
      <div className="px-4 pb-6">
        <Segment value={span} onChange={(v) => { setSpan(v); setOff(0); }} items={[{ id: 'day', label: '日別' }, { id: 'week', label: '週別' }, { id: 'month', label: '月別' }, { id: 'all', label: '全期間' }]} />
        <div className="my-1 flex items-center justify-between"><span className={span === 'all' ? 'invisible' : ''}><IconButton name="back" label="前の期間" onClick={() => setOff(off - 1)} /></span><span className="text-sm font-bold">{title}</span><span className={span === 'all' || off >= 0 ? 'invisible' : ''}><IconButton name="next" label="次の期間" onClick={() => setOff(off + 1)} /></span></div>
        <div className="grid grid-cols-3 border-t border-line py-3 text-sm">
          <div>学習時間<p className="text-xl font-bold"><Dur sec={sum.sec} /></p></div><div>解答数<p className="text-xl font-bold">{sum.n}<span className="text-xs">問</span></p></div><div>正答率<p className="text-xl font-bold">{sum.n ? pct(sum.c, sum.n) : '—'}<span className="text-xs">%</span></p></div>
        </div>
        <div className="mb-1 flex items-center justify-between text-xs"><button type="button" onClick={() => setMetric(metric === 'n' ? 'min' : 'n')} className="flex min-h-11 items-center gap-1.5 font-bold text-brandink"><span className="size-2.5 rounded-sm bg-bar" />{metric === 'n' ? '解答数(問)' : '学習時間(分)'}<span className="font-normal text-sub">切替</span></button><span className="flex items-center gap-1.5"><span className="h-0.5 w-5 bg-ok" />正答率(%)</span></div>
        <Chart key={span + off} pts={pts} metric={metric} />
        <h2 className="mb-2 mt-5 text-[15px] font-bold">これまでの成績</h2>
        <dl className="card grid grid-cols-2 gap-y-3 px-4 py-3 text-sm">{[['累計正答率', all.n ? `${all.rate}%` : '—'], ['初回正答率', all.answered ? `${all.firstRate}%` : '—'], ['学習日数', `${studyDays(st)}日`], ['連続学習日数', `${streak(st)}日`]].map(([l, v]) => <div key={l}><dt className="text-xs text-sub">{l}</dt><dd className="text-lg font-bold">{v}</dd></div>)}</dl>
        <h2 className="mb-3 mt-5 text-[15px] font-bold">分野別正答率</h2>
        <div className="grid gap-3">{SKILLS.map((s) => { const x = skillStats(st, s.id); return <div key={s.id}><div className="mb-1 flex justify-between gap-2 text-sm"><span>{s.name}</span><span className="shrink-0 font-bold">{x.n ? `${x.rate}%` : '—'}<span className="ml-1 text-xs font-normal text-sub">初回 {x.answered ? `${x.firstRate}%` : '—'}</span></span></div><Bar value={x.rate} /></div>; })}</div>
      </div>
    </Screen>
  );
}
