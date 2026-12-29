import { Fragment } from 'react';
import type { Figure as F } from '../data/learn/types';
import { Icon } from './Icon';

const Down = () => <span aria-hidden className="grid h-5 place-items-center text-brand"><svg width="12" height="16" viewBox="0 0 12 16" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" strokeLinejoin="round"><path d="M6 1v13M2 10.500 6 14.500l4-4" /></svg></span>;
const node = 'rounded-lg border border-line bg-card px-3 py-2';

/** 教材の図解。画像を使わず、画面幅と配色に合わせて描画する */
export function Figure({ f }: { f: F }) {
  let body;
  if (f.kind === 'flow') body = <ol>{f.steps.map((s, i) => <Fragment key={i}>{i > 0 && <li aria-hidden><Down /></li>}<li className={`${node} flex items-center gap-3`}>{s.who && <span className="w-[76px] shrink-0 text-xs font-bold leading-snug text-brandink">{s.who}</span>}<span className="min-w-0 flex-1 text-sm leading-snug"><b className="font-bold">{s.label}</b>{s.note && <span className="mt-0.5 block text-[13px] text-sub">{s.note}</span>}</span></li></Fragment>)}</ol>;
  else if (f.kind === 'hub') body = <div><p className="mx-auto w-fit max-w-full rounded-lg bg-brand px-4 py-2.5 text-center text-sm font-bold text-white">{f.center}</p><span aria-hidden className="mx-auto block h-4 w-px bg-brand" /><ul className="grid grid-cols-2 gap-2 border-t border-brand pt-3">{f.nodes.map((n) => <li key={n.label} className={node}><b className="block text-sm leading-snug">{n.label}</b><span className="mt-1 block text-[13px] leading-snug text-sub">{n.note}</span></li>)}</ul></div>;
  else if (f.kind === 'branch') body = <div><p className="rounded-lg border border-brand bg-card px-3 py-2.5 text-center text-sm font-bold text-brandink">{f.ask}</p><ul className="mt-3 grid gap-2">{f.arms.map((a) => <li key={a.when} className={`${node} grid grid-cols-[1fr_16px_1fr] items-center gap-2 text-sm leading-snug`}><span>{a.when}</span><Icon name="next" size={16} className="text-brand" /><span><b className="text-brandink">{a.then}</b>{a.note && <span className="mt-0.5 block text-[13px] text-sub">{a.note}</span>}</span></li>)}</ul></div>;
  else if (f.kind === 'roles') body = <ul className="grid gap-2">{f.roles.map((r) => <li key={r.who} className={`${node} grid grid-cols-[104px_1fr] items-center gap-3`}><b className="text-sm leading-snug text-brandink [overflow-wrap:anywhere]">{r.who}</b><ul className="grid gap-1 border-l border-line pl-3 text-sm leading-snug">{r.does.map((d) => <li key={d}>{d}</li>)}</ul></li>)}</ul>;
  else body = <ol className="flex flex-col-reverse gap-1.5">{f.layers.map((l, i) => <li key={l.label} className={`${node} mx-auto text-center`} style={{ width: `${100 - i * 8}%` }}><b className="block text-sm">{l.label}</b><span className="text-[13px] text-sub">{l.note}</span></li>)}</ol>;
  return <figure className="rounded-xl bg-soft p-3"><figcaption className="mb-3 text-[13px] font-bold">{f.title}</figcaption>{body}</figure>;
}
