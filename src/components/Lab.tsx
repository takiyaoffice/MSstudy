import { Fragment, useState } from 'react';
import type { Lab, Picture, PicNode, Tone } from '../data/learn/types';
import { Icon, type IconName } from './Icon';

const TONE: Record<Tone, { box: string; text: string; icon: IconName; bar: string }> = {
  ok: { box: 'border-ok bg-oksoft', text: 'text-ok', icon: 'tick', bar: 'bg-ok' },
  warn: { box: 'border-warn bg-warnsoft', text: 'text-ink', icon: 'info', bar: 'bg-warn' },
  ng: { box: 'border-ng bg-ngsoft', text: 'text-ng', icon: 'x', bar: 'bg-ng' },
  info: { box: 'border-softline bg-soft', text: 'text-brandink', icon: 'info', bar: 'bg-brand' },
};

/** アイコンを矢印でつないだ絵。at まで進み、stop なら at で止まったことを示す */
function Scene({ nodes, at = nodes.length - 1, stop, tone }: { nodes: PicNode[]; at?: number; stop?: boolean; tone: Tone }) {
  const t = TONE[tone];
  return (
    <ol className="flex items-start">
      {nodes.map((n, i) => {
        const here = i === at;
        return (
          <Fragment key={i}>
            {i > 0 && <li aria-hidden className={`mt-4 flex w-4 shrink-0 justify-center transition-opacity ${i > at ? 'text-sub opacity-35' : 'text-brand'}`}><Icon name="next" size={16} /></li>}
            <li className={`min-w-0 flex-1 text-center transition-opacity ${i > at ? 'opacity-40' : ''}`}>
              <span className={`relative mx-auto grid aspect-square w-full max-w-12 place-items-center rounded-full border-2 transition-colors ${here ? `${t.box} ${t.text}` : i < at ? 'border-brand bg-card text-brandink' : 'border-line bg-card text-sub'}`}>
                <Icon name={n.icon} size={23} />
                {here && <span className={`absolute -right-1.5 -top-1 grid size-5 place-items-center rounded-full text-white ${t.bar}`}><Icon name={stop ? 'x' : t.icon} size={13} /></span>}
              </span>
              <span className="mt-1.5 block px-0.5 text-xs font-bold leading-snug">{n.label}</span>
              {here && stop && <span className="sr-only">ここで止まる</span>}
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}

export function PictureView({ p }: { p: Picture }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-line">
      <figcaption className="bg-soft px-3 py-2.5 text-[13px] font-bold">絵で見る:{p.title}</figcaption>
      {([['ない場合', p.before, 'ng'], ['ある場合', p.after, 'ok']] as const).map(([label, lane, tone]) => (
        <div key={label} className="border-t border-line p-3">
          <p className={`mb-2.5 w-fit rounded-md px-2 py-0.5 text-xs font-bold ${TONE[tone].box} ${TONE[tone].text}`}>{label}</p>
          <Scene nodes={lane.nodes} tone={tone} />
          <p className={`mt-2.5 flex items-start gap-1.5 text-sm font-bold leading-snug ${TONE[tone].text}`}><Icon name={TONE[tone].icon} size={17} className="mt-px" /><span>{lane.result}</span></p>
        </div>
      ))}
    </figure>
  );
}

export function LabView({ lab }: { lab: Lab }) {
  const [v, setV] = useState(() => Object.fromEntries(lab.controls.map((c) => [c.id, 0])));
  const [text, setText] = useState(lab.text?.value ?? '');
  const out = lab.run(v, text);
  const t = TONE[out.tone];
  const done = lab.done(v, out, text);
  return (
    <section aria-label={`シミュレーション:${lab.title}`} className="rounded-xl border-2 border-softline p-3">
      <h4 className="text-[15px] font-bold leading-snug">{lab.title}</h4>
      <p className="mt-1 text-sm leading-relaxed">{lab.intro}</p>
      <p className={`mt-2.5 flex items-start gap-2 rounded-lg px-3 py-2 text-sm leading-snug ${done ? 'bg-oksoft text-ok' : 'bg-soft'}`}><Icon name={done ? 'tick' : 'map'} size={18} /><span><b>{done ? '達成' : 'やってみよう'}</b> {lab.goal}</span></p>

      {lab.text && <label className="mt-3 block text-[13px] font-bold">{lab.text.label}<textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} className="mt-1 block w-full resize-none rounded-lg border border-line bg-card p-2.5 text-base font-normal leading-relaxed" /></label>}
      {lab.controls.map((c) => (
        <fieldset key={c.id} className="mt-3 min-w-0">
          <legend className="mb-1.5 text-[13px] font-bold">{c.label}</legend>
          <div className="flex flex-wrap gap-1.5">
            {c.options.map((o, i) => <button key={o} type="button" aria-pressed={v[c.id] === i} onClick={() => setV({ ...v, [c.id]: i })} className={`min-h-11 rounded-lg border px-3 py-1.5 text-left text-[13px] font-bold leading-snug ${v[c.id] === i ? 'border-brand bg-brand text-white' : 'border-line bg-card'}`}>{o}</button>)}
          </div>
        </fieldset>
      ))}

      <div className="mt-4 rounded-lg bg-soft px-2 py-3"><Scene nodes={lab.nodes} at={out.at} stop={out.stop} tone={out.tone} /></div>
      {out.bars && <ul className="mt-3 grid gap-2.5">{out.bars.items.map((b) => <li key={b.label} className="text-[13px]"><span className="flex justify-between gap-2"><b>{b.label}</b><span>{b.text}</span></span><span className="mt-1 block h-3 overflow-hidden rounded-full bg-track"><span className={`block h-full rounded-full transition-[width] ${TONE[b.tone].bar}`} style={{ width: `${Math.min(100, (b.to / out.bars!.max) * 100)}%` }} /></span></li>)}</ul>}
      {out.rows && <dl className="mt-3 divide-y divide-line rounded-lg border border-line px-3 text-sm">{out.rows.map((r) => <div key={r.label} className="grid grid-cols-[1fr_1.2fr] gap-2 py-2 leading-snug"><dt className="text-sub">{r.label}</dt><dd className={`font-bold ${TONE[r.tone].text}`}>{r.value}</dd></div>)}</dl>}
      <div role="status" className={`mt-3 rounded-lg border p-3 ${t.box}`}><p className={`text-[15px] font-bold leading-snug ${t.text}`}>{out.title}</p><p className="mt-1 text-sm leading-relaxed">{out.why}</p></div>
      <p className="mt-2 text-xs leading-relaxed text-sub">動きの考え方を簡単にした模型です。実際の管理画面や、すべての条件を再現したものではありません。</p>
    </section>
  );
}
