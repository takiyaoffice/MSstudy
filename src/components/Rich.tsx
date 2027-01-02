import { createContext, useContext, useState, type ReactNode } from 'react';
import { TERM_MAP } from '../data/learn';
import { go } from '../lib/router';
import { Button, Sheet } from './ui';

const Open = createContext<(id: string) => void>(() => {});
/** 用語のタップを受けて説明シートを開く。閉じれば読んでいた位置のまま続きを読める */
export function TermProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<string | null>(null);
  const t = id ? TERM_MAP[id] : null;
  return (
    <Open.Provider value={setId}>
      {children}
      {t && <Sheet title={t.name} onClose={() => setId(null)}>
        <p className="text-xs text-sub">{t.en}</p>
        <p className="mt-3 text-[15px] font-bold leading-relaxed">{t.def}</p>
        <p className="mt-2 text-sm leading-relaxed">{t.detail}</p>
        <p className="mt-2 text-sm leading-relaxed"><b className="text-brandink">たとえると</b> {t.more.image}</p>
        <p className="mt-3 rounded-lg bg-soft p-3 text-sm leading-relaxed"><b className="text-brandink">例</b> {t.example}</p>
        <div className="mt-4 grid grid-cols-2 gap-2"><Button kind="outline" onClick={() => { setId(null); go(`term/${t.id}`); }}>辞典で詳しく</Button><Button onClick={() => setId(null)}>続きを読む</Button></div>
      </Sheet>}
    </Open.Provider>
  );
}
export function TermLink({ id, children }: { id: string; children?: ReactNode }) {
  const open = useContext(Open);
  return <button type="button" onClick={() => open(id)} className="inline text-left font-medium text-brandink underline decoration-dotted decoration-1 underline-offset-4">{children ?? TERM_MAP[id]?.name}</button>;
}
const inline = (s: string): ReactNode[] => s.split(/(\[\[[^\]]+\]\]|\*\*[^*]+\*\*|`[^`]+`)/).map((p, i) => {
  if (p.startsWith('[[')) { const [id, label] = p.slice(2, -2).split('|'); return <TermLink key={i} id={id}>{label}</TermLink>; }
  if (p.startsWith('`')) return <code key={i} className="rounded bg-soft px-1 text-[0.92em] [overflow-wrap:anywhere]">{p.slice(1, -1)}</code>;
  return p.startsWith('**') ? <strong key={i}>{inline(p.slice(2, -2))}</strong> : p;
});
export function Rich({ children, className = '' }: { children: string; className?: string }) {
  return <div className={`grid gap-2 text-[15px] leading-[1.8] ${className}`}>{children.split('\n').map((l, i) => (l.startsWith('・') ? <p key={i} className="relative pl-4 before:absolute before:left-1 before:top-[0.75em] before:size-1.5 before:rounded-full before:bg-brand">{inline(l.slice(1))}</p> : <p key={i}>{inline(l)}</p>))}</div>;
}
