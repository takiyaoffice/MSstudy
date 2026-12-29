import { getState } from './store';
let ctx: AudioContext | null = null;
/** 音声ファイルを持たず、その場で短い音を合成する(オフライン対応) */
export function play(kind: 'tap' | 'drop' | 'finish') {
  // 操作前(再読み込み直後の時間切れなど)はブラウザーが音を許可しないため鳴らさない
  if (!getState().settings.sound || navigator.userActivation?.hasBeenActive === false) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const notes = { tap: [660], drop: [520, 780], finish: [523, 659, 784, 1047] }[kind];
    notes.forEach((f, i) => {
      const t = ctx!.currentTime + i * 0.09;
      const o = ctx!.createOscillator(); const g = ctx!.createGain();
      o.frequency.value = f; g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      o.connect(g).connect(ctx!.destination); o.start(t); o.stop(t + 0.13);
    });
  } catch { /* 音が出せない環境では無音で続行 */ }
}
