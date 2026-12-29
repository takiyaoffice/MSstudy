import { useState, type ReactNode } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { Button, Header, Screen, Sheet, SheetItem, Toggle } from '../components/ui';
import { QUESTIONS } from '../data';
import { EXAM } from '../data/exam';
import { TERMS } from '../data/learn';
import { learnSummary } from '../lib/learnStats';
import { isLearnSaveFailed, resetLearn, useLearn } from '../lib/learnStore';
import { fmtDuration, skillStats, studyDays, totalSec } from '../lib/stats';
import { emptyState, isSaveFailed, setState, useStore, type AppState, type Theme } from '../lib/store';

export function ExamDateSheet({ onClose }: { onClose: () => void }) {
  const st = useStore();
  const [v, setV] = useState(st.examDate ?? '');
  const save = (d: string | null) => { setState((s) => ({ ...s, examDate: d })); onClose(); };
  return <Sheet title="試験日" onClose={onClose}><label className="block text-sm">受験予定日<input type="date" value={v} onChange={(e) => setV(e.target.value)} className="mt-1 block h-12 w-full min-w-0 appearance-none rounded-lg border border-line bg-bg px-3 text-base" /></label><div className="mt-4 grid gap-2"><Button disabled={!v} onClick={() => save(v)}>保存する</Button>{st.examDate && <Button kind="outline" onClick={() => save(null)}>試験日を未設定に戻す</Button>}</div></Sheet>;
}
const THEME: Record<Theme, string> = { system: '端末の設定に従う', light: 'オフ', dark: 'オン' };

export function Settings() {
  const st = useStore();
  const [sheet, setSheet] = useState<'date' | 'data' | 'loss' | 'theme' | 'about' | null>(null);
  const [confirm, setConfirm] = useState<'practice' | 'learn' | null>(null);
  const learn = learnSummary(useLearn());
  const set = (p: Partial<AppState['settings']>) => setState((s) => ({ ...s, settings: { ...s.settings, ...p } }));
  const close = () => { setSheet(null); setConfirm(null); };
  const dark = st.settings.theme === 'dark' || (st.settings.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  const row = (icon: IconName, name: string, sub: string, right: ReactNode, onClick?: () => void) => {
    const text = <><Icon name={icon} /><span className="flex-1 text-left"><span className="block text-[15px] font-bold">{name}</span><span className="block text-[13px] text-sub">{sub}</span></span></>;
    return <div className="flex min-h-[68px] items-center border-b border-line last:border-0">{onClick ? <button type="button" onClick={onClick} className="flex min-h-[68px] flex-1 items-center gap-4">{text}{!right && <Icon name="next" size={18} className="text-sub" />}</button> : <div className="flex flex-1 items-center gap-4">{text}</div>}{right}</div>;
  };
  const all = skillStats(st, null);
  return (
    <Screen tab="settings">
      <Header title="設定" />
      <div className="px-4 pb-6">
        {(isSaveFailed() || isLearnSaveFailed()) && <p role="alert" className="mb-3 rounded-lg border border-ng bg-ngsoft p-3 text-sm text-ng">端末に保存できませんでした。空き容量やプライベートブラウズの設定を確認してください。</p>}
        <div className="card px-4">
          {row('calendar', '試験日', st.examDate ? st.examDate.replaceAll('-', '/') : '未設定', null, () => setSheet('date'))}
          {row('db', 'データについて', '端末内に保存されています', null, () => setSheet('data'))}
          {row('warn', 'データ消失の注意', 'ブラウザのデータ削除で履歴が消える可能性があります', null, () => setSheet('loss'))}
          {row('cards', '問題をシャッフル', '未回答・間違いを優先', <Toggle label="問題をシャッフル" on={st.settings.shuffle} onChange={(v) => set({ shuffle: v })} />)}
          {row('sound', 'サウンド', '効果音を再生する', <Toggle label="サウンド" on={st.settings.sound} onChange={(v) => set({ sound: v })} />)}
          {row('moon', 'ダークモード', THEME[st.settings.theme], <Toggle label="ダークモード" on={dark} onChange={(v) => set({ theme: v ? 'dark' : 'light' })} />, () => setSheet('theme'))}
          {row('info', 'このアプリについて', `バージョン ${__APP_VERSION__}`, null, () => setSheet('about'))}
        </div>
      </div>
      {sheet === 'date' && <ExamDateSheet onClose={close} />}
      {sheet === 'theme' && <Sheet title="ダークモード" onClose={close}>{(Object.keys(THEME) as Theme[]).map((t) => <SheetItem key={t} sub={st.settings.theme === t ? '選択中' : undefined} onClick={() => { set({ theme: t }); close(); }}>{THEME[t]}</SheetItem>)}</Sheet>}
      {sheet === 'data' && <Sheet title="学習データ" onClose={close}>
        <h3 className="text-[13px] font-bold text-sub">問題演習</h3>
        <dl className="mb-4 divide-y divide-line text-sm">{[['回答済み問題', `${all.answered}/${all.total}問`], ['のべ回答数', `${all.n}回`], ['学習日数', `${studyDays(st)}日`], ['累計学習時間', fmtDuration(totalSec(st)).map((p) => p.value + p.unit).join('')], ['ブックマーク', `${st.bookmarks.length}問`], ['保存中の採点結果', `${st.results.length}件(最新100件まで)`]].map(([l, v]) => <div key={l} className="flex justify-between py-2.5"><dt>{l}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
        <h3 className="text-[13px] font-bold text-sub">基礎学習</h3>
        <dl className="mb-4 divide-y divide-line text-sm">{[['学習済みテーマ', `${learn.done}/${learn.total}`], ['理解度チェックの正答率', learn.checked ? `${learn.rate}%` : '—']].map(([l, v]) => <div key={l} className="flex justify-between py-2.5"><dt>{l}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
        {confirm ? <div className="grid gap-2"><p className="text-sm text-ng">{confirm === 'learn' ? '基礎学習の学習状態と理解度チェックの記録がすべて消えます。問題演習の記録は残ります。' : '回答履歴・学習時間・ブックマークがすべて消えます。基礎学習の進捗は残ります。'}元に戻せません。</p><Button kind="danger" onClick={() => { if (confirm === 'learn') resetLearn(); else setState((s) => ({ ...emptyState(), settings: s.settings, examDate: s.examDate })); close(); }}>削除する</Button><Button kind="gray" onClick={() => setConfirm(null)}>やめる</Button></div> : <div className="grid gap-2"><Button kind="danger" onClick={() => setConfirm('practice')}>問題演習の記録を削除</Button><Button kind="danger" onClick={() => setConfirm('learn')}>基礎学習の進捗を削除</Button></div>}
      </Sheet>}
      {sheet === 'loss' && <Sheet title="データ消失の注意" onClose={close}><div className="grid gap-3 text-sm leading-relaxed"><p>学習記録はこの端末のブラウザ内だけに保存され、外部には送信されません。次の場合、記録が消えるか引き継がれません。</p><ul className="list-disc pl-5"><li>ブラウザの履歴やWebサイトデータを削除したとき</li><li>ホーム画面のアプリを削除したとき</li><li>機種変更や別のブラウザに切り替えたとき</li><li>プライベートブラウズで使ったとき</li></ul><p>iPhoneのSafariでは、しばらく使わないサイトのデータが自動で削除されることがあります。ホーム画面に追加して使うことをおすすめします。バックアップ機能はありません。</p></div></Sheet>}
      {sheet === 'about' && <Sheet title="このアプリについて" onClose={close}><div className="grid gap-3 text-sm leading-relaxed"><p>SC-401 MASTER バージョン {__APP_VERSION__}・問題 {QUESTIONS.length}問・基礎学習 {learn.total}テーマ・用語 {TERMS.length}語</p><p>対象試験:Exam {EXAM.code}: {EXAM.title}<br />試験ガイド:{EXAM.guideDate} 版({EXAM.checkedAt} 確認)</p><p>完全無料で、オフラインでも学習機能をすべて利用できます。問題と教材は公式の学習目標とMicrosoft Learnをもとに作成したオリジナルで、実際の試験問題ではありません。</p><p>本アプリは学習支援を目的とした非公式アプリで、Microsoftとは関係ありません。</p><a className="font-bold text-brandink underline" href={EXAM.guideUrl} target="_blank" rel="noreferrer">公式試験ガイドを開く</a></div></Sheet>}
    </Screen>
  );
}
