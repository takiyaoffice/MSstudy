import { useEffect, useRef, type ReactNode } from 'react';
import { go } from '../lib/router';
import { Icon, type IconName } from './Icon';

export function Bar({ value, color = 'bg-brand', h = 'h-1.5' }: { value: number; color?: string; h?: string }) {
  return <div className={`${h} w-full overflow-hidden rounded-full bg-track`}><div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>;
}

export function Header({ title, onBack, back = 'back', right }: { title: string; onBack?: () => void; back?: 'back' | 'arrow'; right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 grid h-[calc(52px+env(safe-area-inset-top))] grid-cols-[48px_1fr_48px] items-center bg-bg px-1 pt-[env(safe-area-inset-top)]">
      {onBack ? <IconButton name={back} label="戻る" onClick={onBack} /> : <span />}
      <h1 className="truncate text-center text-[17px] font-bold">{title}</h1>
      <div className="flex justify-end">{right}</div>
    </header>
  );
}
export function IconButton({ name, label, onClick, active }: { name: IconName; label: string; onClick: () => void; active?: boolean }) {
  return <button type="button" aria-label={label} aria-pressed={active} onClick={onClick} className={`grid size-11 place-items-center rounded-full ${active ? 'text-brandink' : 'text-ink'}`}><Icon name={name} fill={active} /></button>;
}

const base = 'flex min-h-12 items-center justify-center rounded-lg px-4 text-[15px] font-bold disabled:opacity-45';
export function Button({ children, onClick, kind = 'primary', disabled, className = '' }: { children: ReactNode; onClick?: () => void; kind?: 'primary' | 'outline' | 'gray' | 'danger'; disabled?: boolean; className?: string }) {
  const k = { primary: 'bg-brand text-white', outline: 'border border-brandink bg-card text-brandink', gray: 'bg-track text-ink', danger: 'border border-ng bg-card text-ng' }[kind];
  return <button type="button" disabled={disabled} onClick={onClick} className={`${base} ${k} ${className}`}>{children}</button>;
}

const NAV: { id: string; label: string; icon: IconName }[] = [
  { id: 'home', label: 'ホーム', icon: 'home' }, { id: 'record', label: '学習記録', icon: 'record' },
  { id: 'stats', label: '統計', icon: 'stats' }, { id: 'settings', label: '設定', icon: 'gear' },
];
/** sticky は下部ナビの直上に固定する操作ボタン */
export function Screen({ tab, children, sticky }: { tab: string; children: ReactNode; sticky?: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col bg-bg">
      <main className="flex-1">{children}</main>
      <div className="sticky bottom-0 z-20 bg-bg">
        {sticky && <div className="px-4 pb-3 pt-2">{sticky}</div>}
        <nav aria-label="メイン" className="grid grid-cols-4 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
          {NAV.map((n) => {
            const on = tab === n.id;
            return <button key={n.id} type="button" aria-current={on ? 'page' : undefined} onClick={() => go(n.id)} className={`flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] ${on ? 'font-bold text-brandink' : 'text-ink'}`}><Icon name={n.icon} fill={on && n.id === 'home'} />{n.label}</button>;
          })}
        </nav>
      </div>
    </div>
  );
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    const o = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { d.close(); document.body.style.overflow = o; };
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className="mx-auto mb-0 mt-auto max-h-[85dvh] w-full max-w-[480px] overflow-y-auto rounded-t-2xl bg-card p-0 text-ink backdrop:bg-black/45">
      <div className="p-4 pb-[calc(20px+env(safe-area-inset-bottom))]">
        <div className="mb-2 flex items-center justify-between"><h2 className="text-base font-bold">{title}</h2><IconButton name="x" label="閉じる" onClick={onClose} /></div>
        {children}
      </div>
    </dialog>
  );
}
export function SheetItem({ children, sub, onClick, disabled }: { children: ReactNode; sub?: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className="flex min-h-13 w-full items-center justify-between gap-3 border-t border-line py-3 text-left disabled:opacity-45">
      <span><span className="block text-[15px] font-bold">{children}</span>{sub && <span className="block text-[13px] text-sub">{sub}</span>}</span>
      <Icon name="next" size={18} className="text-sub" />
    </button>
  );
}
export function Segment<T extends string>({ items, value, onChange }: { items: { id: T; label: string; tone?: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="tablist" className="card flex p-1">
      {items.map((i) => <button key={i.id} role="tab" type="button" aria-selected={value === i.id} onClick={() => onChange(i.id)} className={`min-h-10 flex-1 rounded-md text-sm ${value === i.id ? `font-bold ${i.tone ?? 'bg-brand text-white'}` : ''}`}>{i.label}</button>)}
    </div>
  );
}
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className="grid h-11 w-12 shrink-0 place-items-center"><span className={`flex h-6 w-11 items-center rounded-full p-0.5 ${on ? 'justify-end bg-brand' : 'justify-start bg-[#b9c1ce]'}`}><span className="size-5 rounded-full bg-white shadow" /></span></button>;
}
export const Empty = ({ children }: { children: ReactNode }) => <p className="card px-4 py-10 text-center text-sm leading-relaxed text-sub">{children}</p>;
