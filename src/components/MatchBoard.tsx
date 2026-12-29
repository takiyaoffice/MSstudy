import { useCallback, useEffect, useRef, useState } from 'react';
import type { MatchItem, MatchTarget } from '../data/types';
import { play } from '../lib/sound';
import { Icon } from './Icon';

type Placed = Record<string, string>;
interface Drag { id: string; x: number; y: number; w: number; over: string | null }
const HOLD_MS = 180; const SLOP = 8;

/**
 * 長押しドラッグ(タッチ)/ドラッグ(マウス)/タップ配置の 3 操作が同じ place() を通る。
 * 素早いスワイプは通常のスクロールとして扱う。
 */
export function MatchBoard({ items, targets, value, onChange }: { items: MatchItem[]; targets: MatchTarget[]; value: Placed; onChange: (v: Placed) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const live = useRef<Drag | null>(null);
  const press = useRef<{ id: string; x: number; y: number; w: number; pid: number; timer?: number } | null>(null);
  const skipClick = useRef(false);
  const latest = useRef({ value, onChange });
  latest.current = { value, onChange };

  const at = (t: string) => Object.keys(value).find((k) => value[k] === t);
  const place = useCallback((id: string, target: string | null) => {
    const { value: cur, onChange: emit } = latest.current;
    const next = { ...cur };
    const from = next[id];
    delete next[id];
    if (target) {
      const other = Object.keys(next).find((k) => next[k] === target);
      if (other) { if (from) next[other] = from; else delete next[other]; } // 配置済み同士は入れ替え
      next[id] = target;
    }
    emit(next); setSel(null); play('drop');
  }, []);

  useEffect(() => {
    const el = root.current!;
    const update = (d: Drag | null) => { live.current = d; setDrag(d); };
    const zone = (x: number, y: number) => document.elementFromPoint(x, y)?.closest('[data-drop]')?.getAttribute('data-drop') ?? null;
    let raf = 0;
    const scroll = () => {
      const d = live.current;
      if (!d) return;
      const top = 90, bottom = innerHeight - 150;
      const v = d.y < top ? (d.y - top) / 6 : d.y > bottom ? (d.y - bottom) / 6 : 0;
      if (v) { window.scrollBy(0, v); const over = zone(d.x, d.y); if (over !== d.over) update({ ...d, over }); }
      raf = requestAnimationFrame(scroll);
    };
    const lift = (x: number, y: number) => {
      const p = press.current;
      if (!p) return;
      update({ id: p.id, x, y, w: p.w, over: null });
      setSel(null);
      raf = requestAnimationFrame(scroll);
    };
    const clear = () => { clearTimeout(press.current?.timer); press.current = null; cancelAnimationFrame(raf); update(null); };
    const down = (e: PointerEvent) => {
      const card = (e.target as Element).closest<HTMLElement>('[data-card]');
      skipClick.current = false;
      if (!card || press.current || e.button !== 0 || (e.target as Element).closest('[data-remove]')) return;
      press.current = { id: card.dataset.card!, x: e.clientX, y: e.clientY, w: card.offsetWidth, pid: e.pointerId };
      if (e.pointerType !== 'mouse') press.current.timer = window.setTimeout(() => lift(e.clientX, e.clientY), HOLD_MS);
    };
    const move = (e: PointerEvent) => {
      const p = press.current;
      if (!p || e.pointerId !== p.pid) return;
      if (live.current) { update({ ...live.current, x: e.clientX, y: e.clientY, over: zone(e.clientX, e.clientY) }); return; }
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < SLOP) return;
      if (e.pointerType === 'mouse') lift(e.clientX, e.clientY); else clear();
    };
    const up = (e: PointerEvent) => {
      if (press.current?.pid !== e.pointerId) return;
      const d = live.current;
      const moved = Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) >= SLOP;
      clear();
      if (!d || !moved) return; // 長押しだけで離した場合はタップ選択として扱う
      skipClick.current = true;
      const over = zone(e.clientX, e.clientY);
      if (over === 'bank') { if (latest.current.value[d.id]) place(d.id, null); } else if (over && latest.current.value[d.id] !== over) place(d.id, over);
    };
    const cancel = (e: PointerEvent) => { if (press.current?.pid === e.pointerId) clear(); };
    // iOS Safari: 開始時から passive:false で登録しておかないとドラッグ中のスクロールを止められない
    const touch = (e: TouchEvent) => { if (live.current) e.preventDefault(); };
    const menu = (e: Event) => { if ((e.target as Element).closest('[data-card]')) e.preventDefault(); };
    el.addEventListener('pointerdown', down);
    el.addEventListener('touchmove', touch, { passive: false });
    el.addEventListener('contextmenu', menu);
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel);
    return () => {
      clear();
      el.removeEventListener('pointerdown', down); el.removeEventListener('touchmove', touch); el.removeEventListener('contextmenu', menu);
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel);
    };
  }, [place]);

  const tapCard = (id: string) => {
    if (skipClick.current) return;
    if (sel && sel !== id && value[id]) { place(sel, value[id]); return; }
    setSel(sel === id ? null : id); play('tap');
  };
  const label = (id: string) => items.find((i) => i.id === id)?.label ?? '';
  const cardCls = (id: string) => `drag-card rounded-md border font-bold ${sel === id ? 'border-brandink bg-soft text-brandink ring-2 ring-brandink' : 'border-violetline bg-violetsoft'} ${drag?.id === id ? 'opacity-35' : ''}`;

  return (
    <div ref={root}>
      <p aria-live="polite" className="mb-2 min-h-5 text-xs text-sub">{sel ? `「${label(sel)}」の配置先をタップしてください` : 'カードを長押しして移動、またはタップして配置先を選択'}</p>
      <div className="grid grid-cols-[42%_1fr] gap-x-3">
        <h3 className="mb-2 text-xs font-bold">機能(ドラッグ)</h3><h3 className="mb-2 text-xs font-bold">説明(ドロップ先)</h3>
        <div data-drop="bank" className={`flex flex-col gap-2 rounded-lg ${drag?.over === 'bank' && value[drag.id] ? 'bg-soft outline-2 outline-dashed outline-brandink' : ''}`}>
          {items.map((i) => value[i.id]
            ? <div key={i.id} className="grid min-h-14 place-items-center rounded-md border border-dashed border-line px-2 text-center text-[11px] text-sub">配置済み</div>
            : <button key={i.id} type="button" data-card={i.id} aria-pressed={sel === i.id} onClick={() => tapCard(i.id)} className={`${cardCls(i.id)} min-h-14 px-2 py-2 text-[13px] leading-snug`}>{i.label}</button>)}
        </div>
        <div className="flex flex-col gap-2">
          {targets.map((t) => {
            const c = at(t.id); const hot = drag?.over === t.id;
            return (
              <div key={t.id} data-drop={t.id} className={`min-h-14 rounded-md border bg-card ${hot ? 'border-brandink bg-soft ring-2 ring-brandink' : drag || sel ? 'border-dashed border-brandink' : 'border-softline'}`}>
                <button type="button" aria-disabled={!sel} onClick={() => { if (!skipClick.current && sel) place(sel, t.id); }} aria-label={`配置先: ${t.label}`} className="block min-h-14 w-full px-2.5 py-2 text-left text-xs leading-relaxed text-ink">{t.label}</button>
                {c && <div className="flex items-stretch gap-1 px-1.5 pb-1.5">
                  <button type="button" data-card={c} aria-pressed={sel === c} onClick={() => tapCard(c)} className={`${cardCls(c)} min-h-10 flex-1 px-2 py-1 text-[13px]`}>{label(c)}</button>
                  <button type="button" data-remove aria-label={`${label(c)}の配置を取り消す`} onClick={() => place(c, null)} className="grid w-9 place-items-center text-sub"><Icon name="x" size={16} /></button>
                </div>}
              </div>
            );
          })}
        </div>
      </div>
      {drag && <div className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-[70%] rounded-md border border-violet bg-violetsoft px-2 py-3 text-center text-[13px] font-bold shadow-lg" style={{ left: drag.x, top: drag.y, width: drag.w }}>{label(drag.id)}</div>}
    </div>
  );
}
