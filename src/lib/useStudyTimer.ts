import { useEffect } from 'react';
import { addStudyTime, type Session } from './store';
const TICK = 5; const IDLE_MS = 180_000;
/** 画面が表示され、直近3分以内に操作がある間だけ学習時間を加算する */
export function useStudyTimer(kind?: Session['kind']) {
  useEffect(() => {
    let last = Date.now();
    const touch = () => { last = Date.now(); };
    const evs = ['pointerdown', 'keydown', 'scroll'] as const;
    evs.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    const t = setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - last < IDLE_MS) addStudyTime(TICK, kind);
    }, TICK * 1000);
    return () => { clearInterval(t); evs.forEach((e) => window.removeEventListener(e, touch)); };
  }, [kind]);
}
